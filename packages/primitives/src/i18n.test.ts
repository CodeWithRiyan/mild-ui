import { afterEach, describe, expect, it, vi } from "vitest";
import { firstDayOfWeek, formatDate, formatNumber, formatTime } from "./i18n";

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
