/**
 * Locale-aware formatting helpers built on `Intl`, so date and number components need no
 * date library (no moment, no date-fns).
 *
 * Every helper takes the locale explicitly and never reads the host's: pass `timeZone` to pin
 * the zone, otherwise the host zone is used (which is what a user's own clock should show).
 */

export type DateFormatOptions = Intl.DateTimeFormatOptions;
export type NumberFormatOptions = Intl.NumberFormatOptions;

/** 0 = Sunday ... 6 = Saturday, the same numbering as `Date#getDay`. */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const SUNDAY: WeekdayIndex = 0;
const DEFAULT_DATE_OPTIONS: DateFormatOptions = { dateStyle: "long" };
const DEFAULT_TIME_OPTIONS: DateFormatOptions = { hour: "numeric", minute: "2-digit" };

// CLDR starts the Indonesian week on Sunday, but Indonesian calendars (and this library's
// product spec) start on Monday. Listed here so the exception is explicit and testable.
const FIRST_DAY_OVERRIDES: Readonly<Record<string, WeekdayIndex>> = { id: 1 };

interface WeekInfoLocale extends Intl.Locale {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
}

// Constructing an Intl formatter is far slower than calling one, and a calendar formats dozens of
// cells per render, so formatters are reused per locale + options.
const formatterCache = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();

function cached<Formatter extends Intl.DateTimeFormat | Intl.NumberFormat>(
  kind: "date" | "number",
  locale: string,
  options: object | undefined,
  create: () => Formatter,
): Formatter {
  const key = JSON.stringify([kind, locale, options ?? null]);
  const existing = formatterCache.get(key);
  if (existing) return existing as Formatter;
  const created = create();
  formatterCache.set(key, created);
  return created;
}

function dateFormatter(locale: string, options: DateFormatOptions): Intl.DateTimeFormat {
  return cached("date", locale, options, () => new Intl.DateTimeFormat(locale, options));
}

/** Formats the date part of `value` (default: long date, e.g. "March 9, 2024"). */
export function formatDate(value: Date, locale: string, options?: DateFormatOptions): string {
  return dateFormatter(locale, { ...DEFAULT_DATE_OPTIONS, ...options }).format(value);
}

/** Formats the time part of `value` (default: hour and minute in the locale's clock). */
export function formatTime(value: Date, locale: string, options?: DateFormatOptions): string {
  return dateFormatter(locale, { ...DEFAULT_TIME_OPTIONS, ...options }).format(value);
}

/** Formats a number with the locale's grouping and decimal separators. */
export function formatNumber(value: number, locale: string, options?: NumberFormatOptions): string {
  const formatter = cached("number", locale, options, () => new Intl.NumberFormat(locale, options));
  return formatter.format(value);
}

/** First day of the calendar week for `locale`; Sunday when the locale cannot be resolved. */
export function firstDayOfWeek(locale: string): WeekdayIndex {
  let resolved: WeekInfoLocale;
  try {
    resolved = new Intl.Locale(locale);
  } catch {
    return SUNDAY;
  }
  const override = FIRST_DAY_OVERRIDES[resolved.language];
  if (override !== undefined) return override;
  const info = resolved.getWeekInfo?.() ?? resolved.weekInfo;
  // Intl numbers the week 1 = Monday ... 7 = Sunday; fold 7 onto 0.
  return info ? ((info.firstDay % 7) as WeekdayIndex) : SUNDAY;
}

/** The characters a locale uses inside a formatted number. */
export interface NumberSymbols {
  decimal: string;
  group: string;
  minus: string;
}

export interface NumberDraftRules {
  /** Accept a decimal separator. Defaults to `true`. */
  allowDecimal?: boolean;
  /** Accept a leading minus. Defaults to `true`. */
  allowNegative?: boolean;
}

// formatToParts of a negative number with a group and a fraction exposes all three symbols.
const SYMBOL_PROBE = -12345.6;
const WHITESPACE = /\s/;
const TYPOGRAPHIC_MINUS = "\u2212";
const NUMBER_SHAPE = /^-?(\d+\.?\d*|\.\d+)$/;

/**
 * Decimal, group and minus characters of `locale` (Western digits only: en-US and id-ID).
 * Falls back to the en-US characters for a locale that omits one of them.
 */
export function numberSymbols(locale: string): NumberSymbols {
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(SYMBOL_PROBE);
  const find = (type: string, fallback: string): string =>
    parts.find((part) => part.type === type)?.value ?? fallback;
  return {
    decimal: find("decimal", "."),
    group: find("group", ","),
    minus: find("minusSign", "-"),
  };
}

/** Text typed in `locale` with group separators dropped, "." as decimal and "-" as minus. */
function canonicalNumber(text: string, locale: string): string {
  const { decimal, group, minus } = numberSymbols(locale);
  // Several locales group with a (narrow) no-break space, which keyboards type as a plain space.
  const groupIsSpace = WHITESPACE.test(group);
  return Array.from(text, (character) => {
    if (character === decimal) return ".";
    if (character === minus || character === TYPOGRAPHIC_MINUS) return "-";
    return character === group || (groupIsSpace && WHITESPACE.test(character)) ? "" : character;
  }).join("");
}

/**
 * Reads text typed in `locale` as a number, or `null` when it is not one. Group separators are
 * dropped and the locale's decimal separator is honoured, so "1.234,5" is 1234.5 in id-ID.
 */
export function parseNumber(text: string, locale: string): number | null {
  const canonical = canonicalNumber(text, locale);
  return NUMBER_SHAPE.test(canonical) ? Number(canonical) : null;
}

/**
 * Whether `text` could still become a number in `locale` as the user keeps typing: digits, group
 * separators, at most one decimal separator and a leading minus. The empty string counts.
 */
export function isNumberDraft(text: string, locale: string, rules: NumberDraftRules = {}): boolean {
  const { allowDecimal = true, allowNegative = true } = rules;
  const shape = new RegExp(`^${allowNegative ? "-?" : ""}\\d*${allowDecimal ? "\\.?\\d*" : ""}$`);
  return shape.test(canonicalNumber(text, locale));
}
