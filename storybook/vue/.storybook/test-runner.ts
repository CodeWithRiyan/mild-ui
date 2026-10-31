// Storybook test runner: every story is opened in a real browser and checked with axe-core
// under both themes. Serious and critical violations fail the run. Unlike the jsdom tests in
// packages/*, this covers the visual rules too (contrast ratios, target size, ...).
import type { TestRunnerConfig } from "@storybook/test-runner";
import type { Page } from "playwright";
import type { Result } from "axe-core";
import { getViolations, injectAxe } from "axe-playwright";

const THEMES = ["light", "dark"] as const;
const FAILING_IMPACTS = new Set(["serious", "critical"]);
const STORY_ROOT_SELECTOR = "#storybook-root";
const MAX_AXE_ATTEMPTS = 5;
const AXE_RETRY_DELAY_MS = 200;

// The Storybook a11y addon runs axe on every render too; axe refuses to run twice at once, so
// wait and retry instead of failing the story.
async function findViolations(page: Page): Promise<Result[]> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await getViolations(page, STORY_ROOT_SELECTOR);
    } catch (error) {
      const isBusy = String(error).includes("Axe is already running");
      if (!isBusy || attempt >= MAX_AXE_ATTEMPTS) throw error;
      await page.waitForTimeout(AXE_RETRY_DELAY_MS);
    }
  }
}

function describeViolation(violation: Result): string {
  const targets = violation.nodes.map((node) => node.target.join(" ")).join(", ");
  return `[${violation.impact}] ${violation.id}: ${violation.help} (${targets})`;
}

const config: TestRunnerConfig = {
  async preVisit(page) {
    await injectAxe(page);
  },
  async postVisit(page, context) {
    for (const theme of THEMES) {
      await page.evaluate(async (resolvedTheme) => {
        document.documentElement.setAttribute("data-theme", resolvedTheme);
        document.documentElement.style.colorScheme = resolvedTheme;
        // Colors fade and panels animate in; axe would sample a blend of the old and new state
        // (light text on a half-dark cell) and report a ratio no user ever sees. Looping
        // animations (spinners) never finish, so they are left out.
        const settling = document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
        await Promise.all(settling.map((animation) => animation.finished.catch(() => undefined)));
      }, theme);
      const failing = (await findViolations(page)).filter((violation) =>
        FAILING_IMPACTS.has(violation.impact ?? ""),
      );
      if (failing.length > 0) {
        throw new Error(
          `Accessibility violations in "${context.id}" (${theme} theme):\n${failing
            .map(describeViolation)
            .join("\n")}`,
        );
      }
    }
  },
};

export default config;
