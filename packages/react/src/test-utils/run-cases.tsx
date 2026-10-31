// packages/react/src/test-utils/run-cases.tsx
// Runs the shared, framework-agnostic cases from @mild-ui/test-cases against a
// react render. Each component test provides a factory that turns a case into
// an element; everything else (queries + assertions) is generic.
import * as React from "react";
import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { seriousAxeViolations } from "./axe";
import { RESOLVED_ATTRIBUTE } from "../providers/color-mode";
import type { CaseExpectation, CaseQuery, ComponentCases, RenderCase } from "@mild-ui/test-cases";

const AXE_THEMES = ["light", "dark"] as const;

type ElementFactory = (testCase: RenderCase) => React.ReactElement;

function locate(container: HTMLElement, query: CaseQuery | undefined): HTMLElement {
  if (query?.role) {
    const options = query.name ? { name: query.name } : undefined;
    // Components rendered through a portal (dialogs, toasts) live outside the container.
    return (
      within(container).queryByRole(query.role, options) ??
      within(document.body).getByRole(query.role, options)
    );
  }
  if (query?.selector) {
    const found =
      container.querySelector<HTMLElement>(query.selector) ??
      document.body.querySelector<HTMLElement>(query.selector);
    if (!found) throw new Error(`No element matches selector "${query.selector}"`);
    return found;
  }
  const first = container.firstElementChild;
  if (!(first instanceof HTMLElement)) throw new Error("Nothing was rendered");
  return first;
}

function assertExpectation(element: HTMLElement, expected: CaseExpectation): void {
  for (const cls of expected.classes ?? []) {
    expect(element).toHaveClass(cls);
  }
  for (const cls of expected.absentClasses ?? []) {
    expect(element).not.toHaveClass(cls);
  }
  for (const [attribute, value] of Object.entries(expected.attributes ?? {})) {
    expect(element).toHaveAttribute(attribute, value);
  }
  for (const attribute of expected.absentAttributes ?? []) {
    expect(element).not.toHaveAttribute(attribute);
  }
  if (expected.text !== undefined) {
    expect(element).toHaveTextContent(expected.text);
  }
}

interface RunCasesOptions {
  /**
   * Renders a case for the axe check only. The shared fixtures are bare (no label, no list
   * items), so components that need an accessible name or required children supply them here.
   */
  axeFactory?: ElementFactory;
  /**
   * Time limit in ms for one theme's axe run over all cases. Defaults to the test runner's own.
   * Raise it for components that render a large tree per case (a 42-button month grid), where
   * axe's rule evaluation, not the component, dominates.
   */
  axeTimeout?: number;
}

/**
 * Registers one `it` per shared case.
 *
 * ```tsx
 * runComponentCases(buttonCases, (c) => <Button {...c.props}>{c.children}</Button>);
 * ```
 */
// Axe runs once per case, so a catalogue of cases can outlast the default 5 s on a busy CI machine.
const AXE_TEST_TIMEOUT_MS = 30_000;

export function runComponentCases(
  componentCases: ComponentCases,
  createElement: ElementFactory,
  options: RunCasesOptions = {},
): void {
  const createAxeElement = options.axeFactory ?? createElement;
  describe(`${componentCases.component} (shared cases from @mild-ui/test-cases)`, () => {
    it.each(componentCases.cases)("$name", (testCase) => {
      const { container } = render(createElement(testCase));

      const element = locate(container, testCase.query);
      if (testCase.expected) assertExpectation(element, testCase.expected);

      for (const part of testCase.parts ?? []) {
        const { query, ...expectation } = part;
        assertExpectation(locate(container, query), expectation);
      }
    });
  });

  describe(`${componentCases.component} accessibility (axe-core)`, () => {
    it.each(AXE_THEMES)(
      "every shared case has no serious or critical violation in the %s theme",
      async (theme) => {
        const root = document.documentElement;
        root.setAttribute(RESOLVED_ATTRIBUTE, theme);
        try {
          const violations: string[] = [];
          for (const testCase of componentCases.cases) {
            const { container, unmount } = render(createAxeElement(testCase));
            const found = await seriousAxeViolations(container);
            violations.push(...found.map((message) => `${testCase.name}: ${message}`));
            unmount();
          }
          expect(violations).toEqual([]);
        } finally {
          root.removeAttribute(RESOLVED_ATTRIBUTE);
        }
      },
      options.axeTimeout ?? AXE_TEST_TIMEOUT_MS,
    );
  });
}
