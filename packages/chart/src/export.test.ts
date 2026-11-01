// Public API stability test: each entry point must keep exporting the names listed here.
import { describe, expect, it } from "vitest";
import * as core from "./index";
import * as react from "./react";
import * as vue from "./vue";

describe("@mild-ui/chart entry points", () => {
  it("the root exports the framework-agnostic helpers", () => {
    expect(Object.keys(core)).toEqual(
      expect.arrayContaining([
        "MAX_SERIES",
        "buildBarGeometry",
        "buildLineGeometry",
        "buildTableModel",
        "createChartFormat",
        "createNiceScale",
        "normalizeChartData",
      ]),
    );
  });

  it("the React entry exports the charts and nothing from Vue", () => {
    expect(react.LineChart).toBeDefined();
    expect(react.BarChart).toBeDefined();
    expect(Object.keys(react).sort()).toEqual(["BarChart", "LineChart"]);
  });

  it("the Vue entry exports the charts and nothing from React", () => {
    expect(vue.LineChart).toBeDefined();
    expect(vue.BarChart).toBeDefined();
    expect(Object.keys(vue).sort()).toEqual(["BarChart", "LineChart"]);
  });
});
