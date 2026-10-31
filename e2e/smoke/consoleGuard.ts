import type { Page } from "@playwright/test";

/** Console types that fail a smoke test: hydration problems surface as errors or warnings. */
const FAILING_CONSOLE_TYPES = new Set(["error", "warning"]);

/** Chromium's own GPU driver chatter (software GL in headless): not emitted by the app. */
const BROWSER_NOISE = /^\[\.WebGL-[^\]]*\]GL Driver Message/;

/**
 * Collects every console error/warning and uncaught page error from now on.
 * Call before `page.goto` so nothing emitted during hydration is missed.
 */
export function collectProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (FAILING_CONSOLE_TYPES.has(message.type()) && !BROWSER_NOISE.test(message.text())) {
      problems.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  return problems;
}
