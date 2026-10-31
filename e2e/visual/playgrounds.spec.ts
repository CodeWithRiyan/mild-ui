// One full-page screenshot per playground, per project (viewport x color scheme).
import { expect, test, type Page } from "@playwright/test";

const PLAYGROUNDS = [
  { name: "react", url: "http://localhost:5180/" },
  { name: "vue", url: "http://localhost:5181/" },
] as const;

/** Fonts must be ready, or text metrics (and so the whole layout) shift between runs. */
async function waitUntilSettled(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

for (const playground of PLAYGROUNDS) {
  test(`${playground.name} playground matches its baseline`, async ({ page }, testInfo) => {
    await page.goto(playground.url);
    await waitUntilSettled(page);

    const expectedTheme = testInfo.project.use.colorScheme;
    await expect(page.locator("html")).toHaveAttribute("data-theme", expectedTheme ?? "light");

    await expect(page).toHaveScreenshot(`${playground.name}-playground.png`, { fullPage: true });
  });
}
