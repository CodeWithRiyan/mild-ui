import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { mapViewCases } from "@mild-ui/test-cases/map-view";
import type { RenderCase } from "@mild-ui/test-cases";
import { assertCase } from "../../test-utils/assertCase";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { MapView } from "./MapView";

const NEVER_LOADS = () => new Promise<never>(() => undefined);

/** The shared cases use React prop names; `className` is the Vue `class` attribute. */
function mountCase(testCase: RenderCase) {
  const { className, ...props } = testCase.props;
  return mount(MapView, {
    attachTo: document.body,
    props: {
      mapStyle: "https://example.test/style.json",
      center: [106.8, -6.2],
      loadMaplibre: NEVER_LOADS,
      ...props,
    },
    attrs: className === undefined ? {} : { class: className },
  });
}

describe("MapView (shared cases from @mild-ui/test-cases)", () => {
  it.each(mapViewCases.cases)("$name", (testCase) => {
    const wrapper = mountCase(testCase);
    assertCase(wrapper.element.parentElement as HTMLElement, testCase);
    wrapper.unmount();
  });
});

describe("MapView shared cases accessibility (axe-core)", () => {
  it.each(THEMES)("every case has no serious violation in the %s theme", async (theme) => {
    await withTheme(theme, async () => {
      for (const testCase of mapViewCases.cases) {
        const wrapper = mountCase(testCase);
        expect(await seriousAxeViolations(wrapper.element), testCase.name).toEqual([]);
        wrapper.unmount();
      }
    });
  });
});
