// packages/react/src/test-utils/axe.ts
// Accessibility gate for component tests: the rendered markup must have no axe-core violation,
// under the light, dark and high-contrast themes. The same helper as
// packages/vue/src/test-utils/axe.ts; a11y.test.tsx runs axeViolations() (every impact) on every
// shared case of every component.
//
// jsdom has no layout engine, so rules that need computed geometry or colours (color-contrast)
// report "incomplete" rather than a violation here; structural rules (roles, names, ARIA
// attribute validity, required children, labels) are what this checks. The Storybook a11y
// addon covers the visual rules in a real browser.
import * as React from "react";
import axe, { type Result } from "axe-core";
import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RESOLVED_ATTRIBUTE } from "../providers/color-mode";

export const THEMES = ["light", "dark", "high-contrast"] as const;
const FAILING_IMPACTS = new Set(["serious", "critical"]);

function describeViolation(violation: Result): string {
  const targets = violation.nodes.map((node) => node.target.join(" ")).join(", ");
  return `[${violation.impact}] ${violation.id}: ${violation.help} (${targets})`;
}

const RUN_OPTIONS: axe.RunOptions = {
  // jsdom cannot message into frames; an embedded map's iframe is checked as an element
  // (title, role) but not descended into.
  iframes: false,
  // These are page-level rules; a component renders a fragment of a page.
  rules: {
    region: { enabled: false },
    "page-has-heading-one": { enabled: false },
    // Needs real computed colours and pseudo-elements; jsdom has neither. Storybook's a11y addon
    // runs it, and src/theme-contrast.test.ts checks the token pairs.
    "color-contrast": { enabled: false },
  },
};

/** Runs axe on `element` and returns every violation (any impact), formatted. */
export async function axeViolations(element: Element): Promise<string[]> {
  const results = await axe.run(element, RUN_OPTIONS);
  return results.violations.map(describeViolation);
}

/** Runs axe on `element` and returns the serious/critical violations, formatted. */
export async function seriousAxeViolations(element: Element): Promise<string[]> {
  const results = await axe.run(element, RUN_OPTIONS);
  return results.violations
    .filter((violation) => FAILING_IMPACTS.has(violation.impact ?? ""))
    .map(describeViolation);
}

/** Sets `<html data-theme>` (and color-scheme) as <ThemeProvider> would; returns the reset. */
export function applyTheme(theme: (typeof THEMES)[number]): () => void {
  const root = document.documentElement;
  root.setAttribute(RESOLVED_ATTRIBUTE, theme);
  root.style.colorScheme = theme === "dark" ? "dark" : "light";
  return () => {
    root.removeAttribute(RESOLVED_ATTRIBUTE);
    root.style.colorScheme = "";
  };
}

/**
 * Registers one `it` per theme asserting the rendered markup is free of serious and critical
 * axe violations. `create` returns what to render; it is mounted inside
 * `<html data-theme="light|dark|high-contrast">`, as <ThemeProvider> would set it.
 */
export function itHasNoSeriousAxeViolations(name: string, create: () => React.ReactElement): void {
  describe(`${name} accessibility (axe-core)`, () => {
    it.each(THEMES)("has no serious or critical violation in the %s theme", async (theme) => {
      const resetTheme = applyTheme(theme);
      try {
        const { container } = render(create());
        // Let effects (primitives attaching, portals after hydration) settle.
        await act(async () => {});
        expect(await seriousAxeViolations(container)).toEqual([]);
      } finally {
        resetTheme();
      }
    });
  });
}
