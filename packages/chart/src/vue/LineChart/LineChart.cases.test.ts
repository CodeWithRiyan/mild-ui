import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { lineChartCases } from "@mild-ui/test-cases/line-chart";
import type { RenderCase } from "@mild-ui/test-cases";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { LineChart } from "./LineChart";

/** The shared cases use React prop names; `className` is the Vue `class` attribute. */
function mountCase(testCase: RenderCase) {
  const { className, ...props } = testCase.props;
  return mount(LineChart, {
    attachTo: document.body,
    props: props as never,
    attrs: className === undefined ? {} : { class: className },
  });
}

describe("LineChart (shared cases from @mild-ui/test-cases)", () => {
  it.each(lineChartCases.cases)("$name", (testCase) => {
    const wrapper = mountCase(testCase);
    assertCase(wrapper.element.parentElement as HTMLElement, testCase);
    wrapper.unmount();
  });
});

describe("LineChart shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of lineChartCases.cases) {
        const wrapper = mountCase(testCase);
        expect(await seriousAxeViolations(wrapper.element), testCase.name).toEqual([]);
        wrapper.unmount();
      }
    });
  });
});
