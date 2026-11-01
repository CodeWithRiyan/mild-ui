import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { barChartCases } from "@mild-ui/test-cases/bar-chart";
import type { RenderCase } from "@mild-ui/test-cases";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { BarChart } from "./BarChart";

/** The shared cases use React prop names; `className` is the Vue `class` attribute. */
function mountCase(testCase: RenderCase) {
  const { className, ...props } = testCase.props;
  return mount(BarChart, {
    attachTo: document.body,
    props: props as never,
    attrs: className === undefined ? {} : { class: className },
  });
}

describe("BarChart (shared cases from @mild-ui/test-cases)", () => {
  it.each(barChartCases.cases)("$name", (testCase) => {
    const wrapper = mountCase(testCase);
    assertCase(wrapper.element.parentElement as HTMLElement, testCase);
    wrapper.unmount();
  });
});

describe("BarChart shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of barChartCases.cases) {
        const wrapper = mountCase(testCase);
        expect(await seriousAxeViolations(wrapper.element), testCase.name).toEqual([]);
        wrapper.unmount();
      }
    });
  });
});
