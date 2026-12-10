/**
 * Locale-aware number and date formatting on top of `Intl`, with the formatters cached.
 *
 * Building an `Intl.NumberFormat` or `Intl.DateTimeFormat` is far slower than using one, and
 * components format on every render (a table column, a progress value), so every formatter is
 * built once per locale + options and reused. The cache is bounded (least recently used out).
 *
 *   - `formatNumber(1234.5, { locale: "de-DE" })`               -> "1.234,5"
 *   - `formatCurrency(9.99, "EUR", { locale: "fr-FR" })`        -> "9,99 €"
 *   - `formatDate(date, { timeZone: "Asia/Tokyo" })`            -> "Jan 1, 2025"
 *   - `parseNumber("1.234,5", { locale: "de-DE" })`             -> 1234.5
 *
 * `formatDate` requires an explicit IANA time zone: leaving it to the runtime makes the server
 * (often UTC) and the browser print different days for the same instant, a hydration mismatch.
 */

/** A BCP 47 locale tag, a list of them, or `undefined` for the runtime's default. */
export type Locales = string | readonly string[] | undefined;

export interface NumberOptions extends Intl.NumberFormatOptions {
  locale?: Locales;
}

export interface DateOptions extends Intl.DateTimeFormatOptions {
  locale?: Locales;
  /** IANA time zone, e.g. `"UTC"`, `"Europe/Paris"`, `"America/New_York"`. Required. */
  timeZone: string;
}

export interface ParseNumberOptions {
  locale?: Locales;
}

const MAX_CACHED = 200;
const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();

/** Options as a key that does not depend on property order. */
function keyOf(kind: string, locale: Locales, options: object): string {
  const entries = Object.entries(options)
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return `${kind}|${JSON.stringify(locale ?? null)}|${JSON.stringify(entries)}`;
}

function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat>(key: string, build: () => T): T {
  const hit = cache.get(key);
  if (hit) {
    // Most recently used last: re-insert.
    cache.delete(key);
    cache.set(key, hit);
    return hit as T;
  }
  const formatter = build();
  cache.set(key, formatter);
  if (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value as string);
  return formatter;
}

const localeArg = (locale: Locales) => locale as string | string[] | undefined;

/** The cached `Intl.NumberFormat` for `locale` and `options`. */
export function getNumberFormat(
  locale?: Locales,
  options: Intl.NumberFormatOptions = {},
): Intl.NumberFormat {
  return cached(
    keyOf("number", locale, options),
    () => new Intl.NumberFormat(localeArg(locale), options),
  );
}

/** The cached `Intl.DateTimeFormat` for `locale` and `options`. */
export function getDateTimeFormat(
  locale?: Locales,
  options: Intl.DateTimeFormatOptions = {},
): Intl.DateTimeFormat {
  return cached(
    keyOf("date", locale, options),
    () => new Intl.DateTimeFormat(localeArg(locale), options),
  );
}

/** Empties the formatter cache (tests; a locale data change at runtime). */
export function clearIntlCache(): void {
  cache.clear();
  separators.clear();
}

/** Number of cached formatters. */
export function intlCacheSize(): number {
  return cache.size;
}

export function formatNumber(value: number | bigint, options: NumberOptions = {}): string {
  const { locale, ...format } = options;
  return getNumberFormat(locale, format).format(value);
}

/** `currency` is an ISO 4217 code ("USD", "EUR", "JPY"). */
export function formatCurrency(
  value: number | bigint,
  currency: string,
  options: NumberOptions = {},
): string {
  const { locale, ...format } = options;
  return getNumberFormat(locale, { ...format, style: "currency", currency }).format(value);
}

const DATE_FIELDS = [
  "dateStyle",
  "timeStyle",
  "weekday",
  "era",
  "year",
  "month",
  "day",
  "hour",
  "minute",
  "second",
  "fractionalSecondDigits",
  "timeZoneName",
] as const;

/**
 * Formats an instant in the given IANA time zone. Without any date or time field in `options`
 * it prints the date in the locale's medium style ("Jan 1, 2025").
 */
export function formatDate(date: Date | number | string, options: DateOptions): string {
  const { locale, timeZone, ...format } = options;
  if (typeof timeZone !== "string" || timeZone === "") {
    throw new TypeError('formatDate: pass an IANA time zone, e.g. { timeZone: "UTC" }');
  }
  const hasField = DATE_FIELDS.some((field) => format[field as keyof typeof format] !== undefined);
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = getDateTimeFormat(locale, {
      ...(hasField ? {} : { dateStyle: "medium" }),
      ...format,
      timeZone,
    });
  } catch (error) {
    if (error instanceof RangeError && !isTimeZone(timeZone)) {
      throw new RangeError(`formatDate: "${timeZone}" is not an IANA time zone`);
    }
    throw error;
  }
  return formatter.format(typeof date === "string" ? new Date(date) : date);
}

function isTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

interface Separators {
  group: string;
  decimal: string;
  minus: string;
  /** Localized digit -> ASCII digit, for numbering systems other than latn. */
  digits: Map<string, string>;
}

const separators = new Map<string, Separators>();

function separatorsFor(locale: Locales): Separators {
  const key = JSON.stringify(locale ?? null);
  const hit = separators.get(key);
  if (hit) return hit;
  const parts = getNumberFormat(locale).formatToParts(-12345.6);
  const part = (type: string, fallback: string) =>
    parts.find((p) => p.type === type)?.value ?? fallback;
  const digits = new Map<string, string>();
  const plain = getNumberFormat(locale, { useGrouping: false });
  for (let digit = 0; digit <= 9; digit++) digits.set(plain.format(digit), String(digit));
  const result = {
    group: part("group", ","),
    decimal: part("decimal", "."),
    minus: part("minusSign", "-").replace(/[\u061c\u200e\u200f]/g, ""),
    digits,
  };
  separators.set(key, result);
  return result;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Reads a number the way `formatNumber` writes it in `locale`: group separators (and spaces)
 * dropped, the locale's decimal separator and minus sign understood, localized digits mapped.
 * Returns `NaN` when the text is not a plain number ("12abc", "", "1,2,3" in a locale whose
 * decimal separator is ",").
 */
export function parseNumber(text: string, options: ParseNumberOptions = {}): number {
  const { group, decimal, minus, digits } = separatorsFor(options.locale);
  let normalized = text.trim();
  // Whitespace (including the no-break spaces French and others group with) and bidi marks
  // (Arabic puts one before the minus sign) are never significant.
  normalized = normalized.replace(
    /[\s\u00a0\u202f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,
    "",
  );
  // The typographic apostrophe used by de-CH is often typed as a plain one.
  if (group === "\u2019") normalized = normalized.replace(/'/g, group);
  if (!/\s/.test(group)) {
    // Group separators sit between digits of the integer part only: "1.234,5" is not a number
    // in en-US, where "." is the decimal separator and "," groups.
    const decimalAt = normalized.indexOf(decimal);
    const integer = decimalAt === -1 ? normalized : normalized.slice(0, decimalAt);
    const fraction = decimalAt === -1 ? "" : normalized.slice(decimalAt);
    const betweenDigits = new RegExp(`(?<=\\p{Nd})${escape(group)}(?=\\p{Nd})`, "gu");
    const stripped = integer.replace(betweenDigits, "");
    if (stripped.includes(group) || fraction.includes(group)) return Number.NaN;
    normalized = stripped + fraction;
  }
  normalized = normalized.replace(new RegExp(escape(decimal), "g"), ".");
  normalized = normalized.replace(new RegExp(`^(${escape(minus)}|\u2212)`), "-");
  normalized = Array.from(normalized, (char) => digits.get(char) ?? char).join("");
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}
