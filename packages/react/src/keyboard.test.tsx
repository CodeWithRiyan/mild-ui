// packages/react/src/keyboard.test.tsx
//
// The shared keyboard contracts of @mild-ui/test-cases (src/keyboard/<name>.keys.ts), run on
// the React components (test-utils/run-keys.tsx), each rendered the way its shared cases are
// (test-utils/case-renderers.tsx). Nothing is skipped: every component whose shared cases render
// something a keyboard user reaches (a tab stop or an ARIA widget) must have a contract, and
// every contract must name a component with shared cases.
import * as catalogue from "@mild-ui/test-cases";
import type { ComponentCases, ComponentKeyboard } from "@mild-ui/test-cases";
import { act, cleanup, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseRenderers, rendererFor } from "./test-utils/case-renderers";
import { runKeyboardScenarios } from "./test-utils/run-keys";

/** What a keyboard user can reach or operate. */
const INTERACTIVE = [
  "a[href]",
  "button:not([disabled])",
  'input:not([type="hidden"]):not([disabled])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"]',
  '[role="combobox"], [role="option"], [role="slider"], [role="menuitem"]',
].join(", ");

const values = Object.values(catalogue);
const componentCases = values.filter(
  (value): value is ComponentCases =>
    typeof value === "object" && value !== null && "cases" in value,
);
const keyboards = values.filter(
  (value): value is ComponentKeyboard =>
    typeof value === "object" && value !== null && "scenarios" in value,
);

describe("keyboard contracts cover every interactive component", () => {
  it("every component whose cases render something interactive has a contract", async () => {
    const interactive: string[] = [];
    for (const cases of componentCases) {
      const renderCase = rendererFor(cases);
      for (const testCase of cases.cases) {
        render(renderCase(testCase));
        await act(async () => {});
        const found = document.body.querySelector(INTERACTIVE) !== null;
        cleanup();
        if (found) {
          interactive.push(cases.component);
          break;
        }
      }
    }
    const covered = new Set(keyboards.map((keyboard) => keyboard.component));
    expect(interactive.filter((component) => !covered.has(component))).toEqual([]);
    expect(interactive.length).toBeGreaterThanOrEqual(25);
  });

  it("every contract names a component with shared cases", () => {
    const components = new Set(componentCases.map((cases) => cases.component));
    expect(
      keyboards.filter((keyboard) => !components.has(keyboard.component)).map((k) => k.component),
    ).toEqual([]);
    expect(caseRenderers.length).toBe(componentCases.length);
  });
});

for (const keyboard of keyboards) {
  const cases = componentCases.find((entry) => entry.component === keyboard.component);
  if (cases) runKeyboardScenarios(keyboard, rendererFor(cases));
}
