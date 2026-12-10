// e2e/interactions/menu.spec.ts
//
// The WAI-ARIA menu button and menu keyboard patterns in a real browser, in both built
// Storybooks (stories Overlay/Menu/Default and Overlay/ContextMenu/Default), plus the popover's
// focus handling. The same contract runs in jsdom for both frameworks
// (packages/test-cases/src/keyboard/menu.keys.ts); this checks it with real focus, layout and
// key events.
import { expect, test, type Page } from "@playwright/test";
import { STORYBOOKS, type Framework } from "../visual/storybook";

async function open(page: Page, framework: Framework, id: string) {
  const { port, base } = STORYBOOKS[framework];
  await page.goto(`http://127.0.0.1:${port}${base}iframe.html?id=${id}&viewMode=story`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
}

const focusedText = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, " ").trim());

for (const framework of ["react", "vue"] as const) {
  test(`${framework}: the menu button and menu keyboard patterns`, async ({ page }) => {
    await open(page, framework, "overlay-menu--default");
    const trigger = page.getByRole("button", { name: "Actions" });
    await trigger.focus();

    // Enter opens on the first item; the menu is placed below the button, inside the viewport.
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu", { name: "Actions" });
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("menuitem", { name: "Rename" })).toBeFocused();
    const box = (await menu.boundingBox())!;
    const button = (await trigger.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(button.y + button.height);

    // Arrows wrap, Home / End jump, typeahead.
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Rename" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("Home");
    await page.keyboard.press("s");
    await expect(page.getByRole("menuitem", { name: "Share" })).toBeFocused();

    // ArrowRight opens the submenu beside its item; ArrowLeft closes it.
    await page.keyboard.press("ArrowRight");
    const sub = page.getByRole("menu", { name: "Share" });
    await expect(sub).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Email" })).toBeFocused();
    const subBox = (await sub.boundingBox())!;
    expect(subBox.x).toBeGreaterThan(box.x);
    await page.keyboard.press("ArrowLeft");
    await expect(sub).toBeHidden();
    await expect(page.getByRole("menuitem", { name: "Share" })).toBeFocused();

    // Space toggles the checkbox item in place; a radio item checks itself.
    await page.keyboard.press("ArrowDown");
    const grid = page.getByRole("menuitemcheckbox", { name: "Show grid" });
    await expect(grid).toBeFocused();
    await expect(grid).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press(" ");
    await expect(grid).toHaveAttribute("aria-checked", "false");
    await expect(menu).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press(" ");
    await expect(page.getByRole("menuitemradio", { name: "Small" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    // Escape closes and focus returns to the button.
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // ArrowUp opens on the last item; Enter activates it and closes.
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.getByText("Last action: delete.")).toBeVisible();

    // Tab closes the menu and moves on.
    await page.keyboard.press("Enter");
    await expect(menu).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(menu).toBeHidden();
    expect(await focusedText(page)).not.toBe("Actions");
  });

  test(`${framework}: the context menu opens at the pointer`, async ({ page }) => {
    await open(page, framework, "overlay-contextmenu--default");
    const area = page.getByText("Right-click in this area");
    const areaBox = (await area.boundingBox())!;
    await page.mouse.click(areaBox.x + 20, areaBox.y + 5, { button: "right" });
    const menu = page.getByRole("menu", { name: "Canvas actions" });
    await expect(menu).toBeVisible();
    const box = (await menu.boundingBox())!;
    expect(Math.abs(box.x - (areaBox.x + 20))).toBeLessThan(2);
    expect(Math.abs(box.y - (areaBox.y + 5))).toBeLessThan(2);
    await expect(page.getByRole("menuitem", { name: "Cut" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(page.getByText("Last action: copy.")).toBeVisible();

    // A left click outside closes it.
    await page.mouse.click(areaBox.x + 20, areaBox.y + 5, { button: "right" });
    await expect(menu).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(menu).toBeHidden();
  });

  test(`${framework}: the popover moves focus in and gives it back`, async ({ page }) => {
    await open(page, framework, "overlay-popover--default");
    const trigger = page.getByRole("button", { name: "Filters" });
    await trigger.click();
    const panel = page.getByRole("dialog", { name: "Filters" });
    await expect(panel).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Customer" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
