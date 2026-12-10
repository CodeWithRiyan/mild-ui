// e2e/interactions/nested-overlays.spec.ts
//
// The overlay stack in a real browser, in both built Storybooks (story Overlay/Dialog/Nested):
// a dialog opens an alert dialog, and both have buttons with tooltips. Escape must close the
// topmost overlay only, one press at a time, with focus going back one step each time, and the
// tooltips must be placed by the positioner inside the viewport.
import { expect, test, type Page } from "@playwright/test";
import { STORYBOOKS, type Framework } from "../visual/storybook";

async function open(page: Page, framework: Framework) {
  const { port, base } = STORYBOOKS[framework];
  await page.goto(
    `http://127.0.0.1:${port}${base}iframe.html?id=overlay-dialog--nested&viewMode=story`,
    { waitUntil: "networkidle" },
  );
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
}

/** The tooltip describing `button`, through its aria-describedby. */
async function tooltipOf(page: Page, name: string) {
  const id = await page.getByRole("button", { name }).getAttribute("aria-describedby");
  return page.locator(`[id="${id}"]`);
}

for (const framework of ["react", "vue"] as const) {
  test(`${framework}: nested overlays close from the top down with Escape`, async ({ page }) => {
    await open(page, framework);
    const viewport = page.viewportSize()!;

    const openSettings = page.getByRole("button", { name: "Open settings" });
    await openSettings.click();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

    const deleteAccount = dialog.getByRole("button", { name: "Delete account" });
    await deleteAccount.click();
    const alert = page.getByRole("alertdialog", { name: "Delete the account?" });
    await expect(alert).toBeVisible();

    // The alert dialog focuses Cancel; its tooltip shows on focus, placed next to it.
    const cancel = alert.getByRole("button", { name: "Cancel" });
    await expect(cancel).toBeFocused();
    const cancelTip = await tooltipOf(page, "Cancel");
    await expect(cancelTip).toBeVisible();
    await expect(cancelTip).toHaveAttribute("data-side", /^(top|bottom)$/);
    const tip = (await cancelTip.boundingBox())!;
    const button = (await cancel.boundingBox())!;
    expect(tip.x).toBeGreaterThanOrEqual(0);
    expect(tip.x + tip.width).toBeLessThanOrEqual(viewport.width);
    // Centred on the button, and not covering it.
    expect(Math.abs(tip.x + tip.width / 2 - (button.x + button.width / 2))).toBeLessThan(2);
    expect(tip.y + tip.height <= button.y || tip.y >= button.y + button.height).toBe(true);

    // 1. The tooltip on Cancel.
    await page.keyboard.press("Escape");
    await expect(cancelTip).toBeHidden();
    await expect(alert).toBeVisible();
    await expect(cancel).toBeFocused();

    // 2. The alert dialog; focus goes back to Delete account, whose tooltip shows on focus.
    await page.keyboard.press("Escape");
    await expect(alert).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(deleteAccount).toBeFocused();
    const deleteTip = await tooltipOf(page, "Delete account");
    await expect(deleteTip).toBeVisible();

    // 3. That tooltip.
    await page.keyboard.press("Escape");
    await expect(deleteTip).toBeHidden();
    await expect(dialog).toBeVisible();

    // 4. The dialog; focus back on the page's trigger, scroll unlocked.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(openSettings).toBeFocused();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test(`${framework}: an overlay click closes the topmost dialog only`, async ({ page }) => {
    await open(page, framework);
    await page.getByRole("button", { name: "Open settings" }).click();
    await page.getByRole("button", { name: "Delete account" }).click();
    const alert = page.getByRole("alertdialog");
    await expect(alert).toBeVisible();

    // The alert dialog ignores its overlay: nothing closes (the press takes focus off Cancel,
    // so its tooltip hides).
    await page.mouse.click(5, 5);
    await expect(alert).toBeVisible();
    await expect(await tooltipOf(page, "Cancel")).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(alert).toBeHidden();

    // The dialog closes on its overlay; a click inside it does not close it.
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await dialog.getByText("Open the confirmation").click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });
}
