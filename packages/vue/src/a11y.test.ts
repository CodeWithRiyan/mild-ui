// packages/vue/src/a11y.test.ts
//
// Every shared case of every component in @mild-ui/test-cases, rendered the way the component's
// own test renders it (test-utils/case-renderers.ts), checked with axe-core (test-utils/axe.ts)
// in the light, dark and high-contrast themes. It must find no violation of any impact. Nothing
// is skipped: a component of @mild-ui/test-cases without a renderer fails the first test.
// packages/react/src/a11y.test.tsx is the same test for React.
//
// axe runs on document.body, so what a component teleports there (dialogs, toasts) is checked too.
import * as allCases from "@mild-ui/test-cases";
import type { ComponentCases } from "@mild-ui/test-cases";
import { nextTick } from "vue";
import { render } from "@testing-library/vue";
import { describe, expect, it } from "vitest";
import { caseRenderers, rendererFor } from "./test-utils/case-renderers";
import { applyTheme, axeViolations, THEMES } from "./test-utils/axe";
import { asComponent } from "./test-utils/render";

const isComponentCases = (value: unknown): value is ComponentCases =>
  typeof value === "object" && value !== null && "component" in value && "cases" in value;

const components = Object.values(allCases)
  .filter(isComponentCases)
  .sort((a, b) => a.component.localeCompare(b.component));

describe("accessibility of every shared case (axe-core, every impact)", () => {
  it("renders every component of @mild-ui/test-cases", () => {
    const rendered = new Set(caseRenderers.map((entry) => entry.cases));
    expect(components.filter((cases) => !rendered.has(cases)).map((c) => c.component)).toEqual([]);
    expect(components.length).toBeGreaterThanOrEqual(50);
  });

  describe.each(components.map((cases) => [cases.component, cases] as const))(
    "%s",
    (_component, cases) => {
      const renderCase = rendererFor(cases);
      const runs = cases.cases.flatMap((testCase) =>
        THEMES.map((theme) => [testCase.name, theme, testCase] as const),
      );
      it.each(runs)("%s [%s]", async (_name, theme, testCase) => {
        const resetTheme = applyTheme(theme);
        try {
          render(asComponent(() => renderCase(testCase)));
          // Primitives attach, and teleports move, in the post-flush queue.
          await nextTick();
          await nextTick();
          const violations = await axeViolations(document.body);
          expect(violations, violations.join("\n")).toEqual([]);
        } finally {
          resetTheme();
        }
      });
    },
  );
});
