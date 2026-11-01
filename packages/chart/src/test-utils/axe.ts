// Accessibility gate shared by the React and Vue tests: the rendered markup must have no serious
// or critical axe-core violation, under both the light and the dark theme.
//
// jsdom has no layout engine, so rules that need computed geometry or colours (color-contrast)
// are left to the Storybook test runner; structural rules (roles, names, ARIA validity) run here.
import axe, { type Result } from "axe-core";

export const THEMES = ["light", "dark"] as const;
const FAILING_IMPACTS = new Set(["serious", "critical"]);

function describeViolation(violation: Result): string {
  const targets = violation.nodes.map((node) => node.target.join(" ")).join(", ");
  return `[${violation.impact}] ${violation.id}: ${violation.help} (${targets})`;
}

/** Runs axe on `element` and returns the serious/critical violations, formatted. */
export async function seriousAxeViolations(element: Element): Promise<string[]> {
  const results = await axe.run(element, {
    rules: {
      // Page-level rules; a component renders a fragment of a page.
      region: { enabled: false },
      "page-has-heading-one": { enabled: false },
      // Needs real computed colours; jsdom has none.
      "color-contrast": { enabled: false },
    },
  });
  return results.violations
    .filter((violation) => FAILING_IMPACTS.has(violation.impact ?? ""))
    .map(describeViolation);
}

/** Runs `check` with `<html data-theme="...">` set, as the mild-ui theme provider does. */
export async function withTheme<T>(
  theme: (typeof THEMES)[number],
  check: () => Promise<T>,
): Promise<T> {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  try {
    return await check();
  } finally {
    root.removeAttribute("data-theme");
  }
}
