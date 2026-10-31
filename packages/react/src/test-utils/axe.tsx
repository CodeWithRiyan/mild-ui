// packages/react/src/test-utils/axe.tsx
// Accessibility gate shared by every component test: the rendered markup must have no serious
// or critical axe-core violation, under both the light and the dark theme.
//
// jsdom has no layout engine, so rules that need computed geometry or colours (color-contrast)
// report "incomplete" rather than a violation here; structural rules (roles, names, ARIA
// attribute validity, required children, labels) are what this checks. The Storybook test
// runner covers the visual rules in a real browser.
import * as React from "react";
import axe, { type Result } from "axe-core";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RESOLVED_ATTRIBUTE } from "../providers/color-mode";

const THEMES = ["light", "dark"] as const;
const FAILING_IMPACTS = new Set(["serious", "critical"]);

function describeViolation(violation: Result): string {
  const targets = violation.nodes.map((node) => node.target.join(" ")).join(", ");
  return `[${violation.impact}] ${violation.id}: ${violation.help} (${targets})`;
}

/** Runs axe on `element` and returns the serious/critical violations, formatted. */
export async function seriousAxeViolations(element: Element): Promise<string[]> {
  const results = await axe.run(element, {
    // jsdom cannot message into frames; an embedded map's iframe is checked as an element
    // (title, role) but not descended into.
    iframes: false,
    // These are page-level rules; a component renders a fragment of a page.
    rules: {
      region: { enabled: false },
      "page-has-heading-one": { enabled: false },
      // Needs real computed colours and pseudo-elements; jsdom has neither.
      "color-contrast": { enabled: false },
    },
  });
  return results.violations
    .filter((violation) => FAILING_IMPACTS.has(violation.impact ?? ""))
    .map(describeViolation);
}

/**
 * Registers one `it` per theme asserting the rendered element is free of serious and critical
 * axe violations. It is mounted with `<html data-theme="light|dark">`, as <ThemeProvider> sets it.
 */
export function itHasNoSeriousAxeViolations(name: string, create: () => React.ReactElement): void {
  describe(`${name} accessibility (axe-core)`, () => {
    it.each(THEMES)("has no serious or critical violation in the %s theme", async (theme) => {
      const root = document.documentElement;
      root.setAttribute(RESOLVED_ATTRIBUTE, theme);
      root.style.colorScheme = theme;
      try {
        const { container } = render(create());
        expect(await seriousAxeViolations(container)).toEqual([]);
      } finally {
        root.removeAttribute(RESOLVED_ATTRIBUTE);
        root.style.colorScheme = "";
      }
    });
  });
}
