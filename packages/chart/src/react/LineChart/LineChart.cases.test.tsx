import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { lineChartCases } from "@mild-ui/test-cases/line-chart";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { LineChart, type LineChartProps } from "./LineChart";

const renderCase = (props: Record<string, unknown>) =>
  render(<LineChart {...(props as unknown as LineChartProps)} />);

describe("LineChart (shared cases from @mild-ui/test-cases)", () => {
  it.each(lineChartCases.cases)("$name", (testCase) => {
    const { container } = renderCase(testCase.props);
    assertCase(container, testCase);
  });
});

describe("LineChart shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of lineChartCases.cases) {
        const { container, unmount } = renderCase(testCase.props);
        expect(await seriousAxeViolations(container), testCase.name).toEqual([]);
        unmount();
      }
    });
  });
});
