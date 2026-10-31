import { expect, test } from "@playwright/test";
import { collectProblems } from "./consoleGuard";

const TEMPLATES = [
  { name: "next-app-router", url: "http://localhost:3100/" },
  { name: "nuxt", url: "http://localhost:3101/" },
] as const;

test("the guard reports a hydration warning (it cannot pass vacuously)", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("about:blank");
  await page.evaluate(() => {
    console.error("Hydration failed because the server rendered HTML didn't match the client");
    console.warn("[Vue warn]: Hydration node mismatch");
  });
  expect(problems).toHaveLength(2);
});

for (const template of TEMPLATES) {
  test(`${template.name} hydrates without console errors or warnings`, async ({ page }) => {
    const problems = collectProblems(page);

    await page.goto(template.url);
    await page.waitForLoadState("networkidle");
    // Interact so lazily hydrated islands run too, then give hydration a beat to report.
    await page.locator("button").first().focus();
    await page.waitForTimeout(500);

    await expect(page.locator("h1").first()).toBeVisible();
    expect(problems).toEqual([]);
  });
}
