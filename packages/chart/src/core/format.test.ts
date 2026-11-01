import { describe, expect, it } from "vitest";
import { createChartFormat } from "./format";

describe("createChartFormat", () => {
  it("formats with Intl for the locale", () => {
    expect(createChartFormat("en-US").formatValue(1234.5)).toBe("1,234.5");
    expect(createChartFormat("id-ID").formatValue(1234.5)).toBe("1.234,5");
  });

  it("defaults to en-US and caps the decimals", () => {
    expect(createChartFormat().formatValue(1 / 3)).toBe("0.33");
  });

  it("lets a custom formatter win", () => {
    expect(createChartFormat("id-ID", (value) => `Rp${value}`).formatValue(5)).toBe("Rp5");
  });
});
