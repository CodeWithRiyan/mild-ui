import { describe, expect, it } from "vitest";
import { buildTableModel, summarizeChart } from "./table";
import { normalizeChartData } from "./series";

const data = normalizeChartData(
  ["Jan", "Feb"],
  [
    { name: "Sales", values: [1200, 3400.5] },
    { name: "Costs", values: [null, 8] },
  ],
);

describe("buildTableModel", () => {
  const model = buildTableModel(data, { formatValue: (value) => `#${value}` }, "Month");

  it("has one header per series after the category header", () => {
    expect(model.headers).toEqual(["Month", "Sales", "Costs"]);
  });

  it("has one row per category with formatted cells and a dash for gaps", () => {
    expect(model.rows).toEqual([
      { category: "Jan", cells: ["#1200", "—"] },
      { category: "Feb", cells: ["#3400.5", "#8"] },
    ]);
  });
});

describe("summarizeChart", () => {
  it("names the chart kind and the size of the data", () => {
    expect(summarizeChart("line", data)).toBe("Line chart with 2 series and 2 categories.");
    expect(summarizeChart("bar", normalizeChartData(["a"], [{ name: "s", values: [1] }]))).toBe(
      "Bar chart with 1 series and 1 category.",
    );
  });

  it("mentions series that were dropped over the limit", () => {
    const many = normalizeChartData(
      ["a"],
      Array.from({ length: 5 }, (_, index) => ({ name: `s${index}`, values: [1] })),
    );
    expect(summarizeChart("line", many)).toContain("1 series beyond the limit of 4 is not shown");
  });
});
