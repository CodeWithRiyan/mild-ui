import { afterEach, describe, expect, it, vi } from "vitest";
import {
  firstDayOfWeek,
  formatDate,
  formatNumber,
  formatTime,
  isNumberDraft,
  numberSymbols,
  parseNumber,
} from "./i18n";

// 2024-03-09 18:30 UTC is already 2024-03-10 01:30 in Asia/Jakarta (UTC+7): the pair that
// exposes a day shift when a formatter silently uses the host time zone.
const INSTANT = new Date(Date.UTC(2024, 2, 9, 18, 30, 0));

describe("formatDate", () => {
  it.each([
    ["en-US", "UTC", "March 9, 2024"],
    ["en-US", "Asia/Jakarta", "March 10, 2024"],
    ["id-ID", "UTC", "9 Maret 2024"],
    ["id-ID", "Asia/Jakarta", "10 Maret 2024"],
  ])("formats %s in %s", (locale, timeZone, expected) => {
    expect(formatDate(INSTANT, locale, { timeZone })).toBe(expected);
  });

  it("honours custom Intl options", () => {
    expect(formatDate(INSTANT, "en-US", { timeZone: "UTC", dateStyle: "short" })).toBe("3/9/24");
  });

  it("uses the host time zone when none is given", () => {
    const host = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(INSTANT);
    expect(formatDate(INSTANT, "en-US")).toBe(host);
  });
});

describe("formatTime", () => {
  it.each([
    ["en-US", "UTC", "6:30 PM"],
    ["en-US", "Asia/Jakarta", "1:30 AM"],
    ["id-ID", "UTC", "18.30"],
    ["id-ID", "Asia/Jakarta", "1.30"],
  ])("formats %s in %s", (locale, timeZone, expected) => {
    expect(formatTime(INSTANT, locale, { timeZone })).toBe(expected);
  });

  it("can force a 24-hour clock", () => {
    expect(formatTime(INSTANT, "en-US", { timeZone: "UTC", hour12: false })).toBe("18:30");
  });
});

describe("formatNumber", () => {
  it.each([
    ["en-US", 1234567.891, "1,234,567.891"],
    ["id-ID", 1234567.891, "1.234.567,891"],
    ["en-US", -0.5, "-0.5"],
    ["id-ID", 0, "0"],
  ])("formats %s %s", (locale, value, expected) => {
    expect(formatNumber(value, locale)).toBe(expected);
  });

  it("supports currency and fraction options", () => {
    expect(formatNumber(1500, "id-ID", { style: "currency", currency: "IDR" })).toMatch(
      /^Rp\s1\.500$/,
    );
    expect(formatNumber(1.5, "en-US", { minimumFractionDigits: 2 })).toBe("1.50");
  });
});

describe("firstDayOfWeek", () => {
  it.each([
    ["en-US", 0],
    ["id-ID", 1],
    ["id", 1],
    ["de-DE", 1],
    ["en-GB", 1],
    ["ar-EG", 6],
  ])("returns %s -> %i (0 = Sunday)", (locale, expected) => {
    expect(firstDayOfWeek(locale)).toBe(expected);
  });

  it("falls back to Sunday for a locale it cannot resolve", () => {
    expect(firstDayOfWeek("zz-invalid-locale-tag")).toBe(0);
  });

  describe("on runtimes with a partial Intl.Locale", () => {
    afterEach(() => vi.unstubAllGlobals());

    function stubLocale(shape: object): void {
      class FakeLocale {
        language = "xx";
        constructor() {
          Object.assign(this, shape);
        }
      }
      vi.stubGlobal("Intl", { ...Intl, Locale: FakeLocale });
    }

    it("reads the legacy weekInfo property when getWeekInfo is missing", () => {
      stubLocale({ weekInfo: { firstDay: 6 } });
      expect(firstDayOfWeek("xx")).toBe(6);
    });

    it("falls back to Sunday when the runtime exposes no week data", () => {
      stubLocale({});
      expect(firstDayOfWeek("xx")).toBe(0);
    });
  });
});

describe("numberSymbols", () => {
  it.each([
    ["en-US", ".", ","],
    ["id-ID", ",", "."],
  ])("reads the %s separators", (locale, decimal, group) => {
    expect(numberSymbols(locale)).toMatchObject({ decimal, group });
  });
});

describe("parseNumber", () => {
  it.each([
    ["en-US", "1,234.5", 1234.5],
    ["id-ID", "1.234,5", 1234.5],
    ["en-US", "-0.25", -0.25],
    ["id-ID", "-12,75", -12.75],
    ["en-US", "\u22128", -8],
    ["en-US", "1.", 1],
    ["id-ID", "42", 42],
  ])("reads %s %s as %s", (locale, text, expected) => {
    expect(parseNumber(text, locale)).toBe(expected);
  });

  it.each(["", "-", ".", "abc", "1.2.3", "1e5", "--1"])("rejects %j", (text) => {
    expect(parseNumber(text, "en-US")).toBeNull();
  });

  it("does not read an en-US decimal point as the id-ID decimal comma", () => {
    // In id-ID "." groups thousands, so "1.5" is fifteen.
    expect(parseNumber("1.5", "id-ID")).toBe(15);
  });
});

describe("isNumberDraft", () => {
  it.each([
    ["en-US", "", true],
    ["en-US", "-", true],
    ["en-US", "12,3", true],
    ["en-US", "1.5", true],
    ["en-US", "1.5.", false],
    ["en-US", "a", false],
    ["en-US", "1e", false],
    ["en-US", "1-", false],
    ["id-ID", "1,5", true],
    ["id-ID", "1,5,", false],
    ["id-ID", "1.234", true],
  ])("%s %j -> %s", (locale, text, expected) => {
    expect(isNumberDraft(text, locale)).toBe(expected);
  });

  it("can forbid decimals and negatives", () => {
    expect(isNumberDraft("1.5", "en-US", { allowDecimal: false })).toBe(false);
    expect(isNumberDraft("-1", "en-US", { allowNegative: false })).toBe(false);
    expect(isNumberDraft("15", "en-US", { allowDecimal: false, allowNegative: false })).toBe(true);
  });
});
