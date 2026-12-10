import { afterEach, describe, expect, it } from "vitest";
import {
  clearIntlCache,
  formatCurrency,
  formatDate,
  formatNumber,
  getDateTimeFormat,
  getNumberFormat,
  intlCacheSize,
  parseNumber,
} from "./intl";

// Intl output uses no-break spaces in some locales; compare with plain spaces.
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, " ");

afterEach(() => {
  clearIntlCache();
});

describe("formatter cache", () => {
  it("builds one formatter per locale + options and reuses it", () => {
    const first = getNumberFormat("en-US", { maximumFractionDigits: 2, useGrouping: true });
    // Same options in another order: same formatter.
    const second = getNumberFormat("en-US", { useGrouping: true, maximumFractionDigits: 2 });
    expect(second).toBe(first);
    expect(getNumberFormat("de-DE", { maximumFractionDigits: 2, useGrouping: true })).not.toBe(
      first,
    );
    expect(getDateTimeFormat("en-US", { timeZone: "UTC" })).toBe(
      getDateTimeFormat("en-US", { timeZone: "UTC" }),
    );
    expect(intlCacheSize()).toBe(3);
  });

  it("formats through the cache", () => {
    formatNumber(1, { locale: "en-US" });
    formatNumber(2, { locale: "en-US" });
    formatCurrency(3, "USD", { locale: "en-US" });
    formatCurrency(4, "USD", { locale: "en-US" });
    expect(intlCacheSize()).toBe(2);
  });

  it("ignores options set to undefined in the key", () => {
    expect(getNumberFormat("en-US", { style: undefined })).toBe(getNumberFormat("en-US"));
  });

  it("is bounded: the least recently used formatter goes first", () => {
    const kept = getNumberFormat("en-US", { minimumFractionDigits: 0 });
    for (let digits = 1; digits <= 20; digits++) {
      for (let integer = 1; integer <= 10; integer++) {
        getNumberFormat("en-US", { minimumFractionDigits: digits, minimumIntegerDigits: integer });
        // Touch `kept` so it stays recently used.
        expect(getNumberFormat("en-US", { minimumFractionDigits: 0 })).toBe(kept);
      }
    }
    expect(intlCacheSize()).toBe(200);
    // The first of the 200 others was evicted.
    const first = getNumberFormat("en-US", { minimumFractionDigits: 1, minimumIntegerDigits: 1 });
    expect(intlCacheSize()).toBe(200);
    expect(first).toBeInstanceOf(Intl.NumberFormat);
  });
});

describe("formatNumber", () => {
  it("formats per locale", () => {
    expect(formatNumber(1234567.891, { locale: "en-US" })).toBe("1,234,567.891");
    expect(formatNumber(1234567.891, { locale: "de-DE" })).toBe("1.234.567,891");
    expect(plain(formatNumber(1234567.891, { locale: "fr-FR" }))).toBe("1 234 567,891");
  });

  it("passes Intl options through", () => {
    expect(formatNumber(0.256, { locale: "en-US", style: "percent" })).toBe("26%");
    expect(formatNumber(1234.5, { locale: "en-US", maximumFractionDigits: 0 })).toBe("1,235");
    expect(formatNumber(1500, { locale: "en-US", notation: "compact" })).toBe("1.5K");
    expect(formatNumber(12345678901234567890n, { locale: "en-US" })).toBe(
      "12,345,678,901,234,567,890",
    );
  });
});

describe("formatCurrency", () => {
  it("formats an ISO 4217 currency per locale", () => {
    expect(formatCurrency(1234.5, "USD", { locale: "en-US" })).toBe("$1,234.50");
    expect(plain(formatCurrency(1234.5, "EUR", { locale: "de-DE" }))).toBe("1.234,50 €");
    expect(formatCurrency(1234, "JPY", { locale: "ja-JP" })).toBe("￥1,234");
  });

  it("keeps the other options", () => {
    expect(formatCurrency(-5, "USD", { locale: "en-US", currencySign: "accounting" })).toBe(
      "($5.00)",
    );
  });
});

describe("formatDate", () => {
  // 2024-12-31 23:30 in New York is already 2025-01-01 in UTC and Tokyo.
  const instant = new Date("2025-01-01T04:30:00Z");

  it("prints the day in the given time zone, not the runtime's", () => {
    expect(formatDate(instant, { locale: "en-US", timeZone: "America/New_York" })).toBe(
      "Dec 31, 2024",
    );
    expect(formatDate(instant, { locale: "en-US", timeZone: "UTC" })).toBe("Jan 1, 2025");
    expect(formatDate(instant, { locale: "en-US", timeZone: "Asia/Tokyo" })).toBe("Jan 1, 2025");
  });

  it("accepts a timestamp or an ISO string, and date/time fields", () => {
    expect(
      formatDate(instant.getTime(), {
        locale: "en-GB",
        timeZone: "Europe/London",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    ).toBe("04:30");
    expect(
      formatDate("2025-06-15T12:00:00Z", {
        locale: "de-DE",
        timeZone: "Europe/Berlin",
        dateStyle: "full",
        timeStyle: "short",
      }),
    ).toBe("Sonntag, 15. Juni 2025 um 14:00");
  });

  it("requires an IANA time zone", () => {
    expect(() => formatDate(instant, { timeZone: "" })).toThrow(TypeError);
    expect(() => formatDate(instant, {} as never)).toThrow(/IANA time zone/);
    expect(() => formatDate(instant, { timeZone: "Mars/Olympus_Mons" })).toThrow(
      'formatDate: "Mars/Olympus_Mons" is not an IANA time zone',
    );
  });

  it("lets other Intl errors through", () => {
    expect(() => formatDate(instant, { timeZone: "UTC", month: "sometimes" as never })).toThrow(
      RangeError,
    );
    expect(() => formatDate("not a date", { timeZone: "UTC" })).toThrow(RangeError);
  });
});

describe("parseNumber", () => {
  it("reads what formatNumber writes, per locale", () => {
    for (const locale of [
      "en-US",
      "de-DE",
      "fr-FR",
      "de-CH",
      "en-IN",
      "ar-EG",
      "hi-IN-u-nu-deva",
    ]) {
      for (const value of [0, 7, -1234.5, 1234567.891, 0.25]) {
        expect(parseNumber(formatNumber(value, { locale }), { locale }), `${locale} ${value}`).toBe(
          value,
        );
      }
    }
  });

  it("accepts typed input", () => {
    expect(parseNumber("1,234.5", { locale: "en-US" })).toBe(1234.5);
    expect(parseNumber(" 1234.5 ")).toBe(1234.5);
    expect(parseNumber("1.234,5", { locale: "de-DE" })).toBe(1234.5);
    expect(parseNumber("1 234,5", { locale: "fr-FR" })).toBe(1234.5);
    expect(parseNumber("1'234.5", { locale: "de-CH" })).toBe(1234.5);
    expect(parseNumber("\u22125", { locale: "en-US" })).toBe(-5);
    expect(parseNumber("+5")).toBe(5);
    expect(parseNumber(".5")).toBe(0.5);
    expect(parseNumber("1e3")).toBe(1000);
  });

  it("returns NaN for anything that is not a plain number", () => {
    for (const text of ["", " ", "abc", "12abc", "1,2,3", "--1", "$5", "1,2e"]) {
      expect(parseNumber(text, { locale: "de-DE" }), text).toBeNaN();
    }
    // Group separators only between digits of the integer part.
    for (const text of ["1.234,5", "1,,234", ",5", "5,", "1.5,0"]) {
      expect(parseNumber(text, { locale: "en-US" }), text).toBeNaN();
    }
  });
});
