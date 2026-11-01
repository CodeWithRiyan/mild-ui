import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { barChartCases } from "@mild-ui/test-cases/bar-chart";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { BarChart, type BarChartProps } from "./BarChart";

const renderCase = (props: Record<string, unknown>) =>
  render(<BarChart {...(props as unknown as BarChartProps)} />);

describe("BarChart (shared cases from @mild-ui/test-cases)", () => {
  it.each(barChartCases.cases)("$name", (testCase) => {
    const { container } = renderCase(testCase.props);
    assertCase(container, testCase);
  });
});

describe("BarChart shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of barChartCases.cases) {
        const { container, unmount } = renderCase(testCase.props);
        expect(await seriousAxeViolations(container), testCase.name).toEqual([]);
        unmount();
      }
    });
  });
});
