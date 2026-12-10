// e2e/interactions/composites.spec.ts
//
// The composite inputs in a real browser (Chromium), in both built Storybooks:
//
//   - Combobox: the WAI-ARIA combobox pattern with the real keyboard (focus stays in the input,
//     aria-activedescendant names a visible option, Down / Up / Enter / Escape, filtering), and
//     axe-core on the open combobox, colour contrast included;
//   - FileUpload: progress bars from the app, Delete / Backspace on the focused file, the
//     messages for a file that breaks the rules, axe-core;
//   - CommandPalette (Ctrl+K, ⌘K), Drawer (Escape, focus back), CopyButton (the real
//     clipboard), ColorPicker (the keyboard), MultiSelect, TagsInput, and the TimePicker's list
//     (00 to 12, the minute locked at 12).
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { STORYBOOKS, type Framework } from "../visual/storybook";

const require = createRequire(import.meta.url);
const AXE = join(
  dirname(
    require.resolve("axe-core/package.json", {
      paths: [join(dirname(fileURLToPath(import.meta.url)), "../../packages/react")],
    }),
  ),
  "axe.min.js",
);

async function open(page: Page, framework: Framework, id: string) {
  const { port, base } = STORYBOOKS[framework];
  await page.goto(`http://127.0.0.1:${port}${base}iframe.html?id=${id}&viewMode=story`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
}

/** axe-core's violations (every impact) inside `selector`. */
async function axeViolations(page: Page, selector: string): Promise<string[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (context) => {
    const { violations } = await (
      window as unknown as {
        axe: { run: (context: string) => Promise<{ violations: { id: string; help: string }[] }> };
      }
    ).axe.run(context);
    return violations.map((violation) => `${violation.id}: ${violation.help}`);
  }, selector);
}

for (const framework of ["react", "vue"] as const) {
  test(`${framework}: Combobox follows the ARIA combobox pattern with the real keyboard`, async ({
    page,
  }) => {
    await open(page, framework, "components-combobox--default");
    const input = page.getByRole("combobox", { name: "Fruit" });
    // The option the input's aria-activedescendant names: its text, and whether it is shown.
    const active = async () => {
      const id = await input.getAttribute("aria-activedescendant");
      if (!id) return null;
      const option = page.locator(`[id="${id}"]`);
      return `${(await option.textContent())?.trim()} ${await option.isVisible()}`;
    };
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-expanded", "true");
    const listbox = page.getByRole("listbox", { name: "Fruit" });
    await expect(listbox).toBeVisible();
    expect(await input.getAttribute("aria-controls")).toBe(await listbox.getAttribute("id"));
    await expect.poll(active).toBe("Apple true");
    await page.keyboard.press("ArrowDown");
    await expect.poll(active).toBe("Apricot true");
    await expect(input).toBeFocused();
    expect(await axeViolations(page, ".mild-combobox")).toEqual([]);
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("Apricot");
    await expect(input).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Escape");
    await expect(input).toHaveValue("");
    await page.keyboard.type("berry");
    await expect(page.getByRole("option")).toHaveText(["Blueberry"]);
    await expect(input).not.toHaveAttribute("aria-activedescendant");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("Blueberry");
    // A click on an option picks it and leaves focus in the input.
    await page.getByRole("button", { name: "Show suggestions" }).click();
    await page.getByRole("option", { name: "Mango" }).click();
    await expect(input).toHaveValue("Mango");
    await expect(input).toBeFocused();
  });

  test(`${framework}: FileUpload exposes progress, removes files by keyboard, explains rejections`, async ({
    page,
  }) => {
    await open(page, framework, "components-fileupload--with-progress");
    const bar = page.getByRole("progressbar", { name: "Uploading photo.png" });
    await expect(bar).toHaveAttribute("aria-valuenow", "45");
    await expect(page.getByRole("progressbar", { name: "Uploading report.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(await axeViolations(page, ".mild-file-upload")).toEqual([]);
    const items = page.locator("[data-file-item]");
    await page.getByRole("button", { name: "Choose files" }).focus();
    await page.keyboard.press("Tab");
    await expect(items.nth(0)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(items.nth(1)).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(items).toHaveCount(2);
    await expect(items.nth(1)).toBeFocused();
    await expect(items.nth(1)).toHaveAttribute("data-file-name", "notes.txt");
    await page.keyboard.press("Backspace");
    await expect(items).toHaveCount(1);
    await expect(items.nth(0)).toBeFocused();
    await page.keyboard.press("Delete");
    await expect(items).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Choose files" })).toBeFocused();

    await open(page, framework, "components-fileupload--rules");
    await page.locator('input[type="file"]').setInputFiles([
      { name: "report.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7") },
      { name: "setup.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") },
      { name: "huge.png", mimeType: "image/png", buffer: Buffer.alloc(6 * 1024 * 1024) },
    ]);
    const alert = page.getByRole("alert");
    await expect(alert).toContainText(
      "setup.exe is not an accepted file type: use .pdf or image files.",
    );
    await expect(alert).toContainText("huge.png is 6 MB; the limit is 5 MB.");
    await expect(page.locator("[data-file-item]")).toHaveCount(1);
  });

  test(`${framework}: CommandPalette opens with Ctrl+K and ⌘K, runs a command`, async ({
    page,
  }) => {
    await open(page, framework, "components-commandpalette--default");
    await page.keyboard.press("Control+k");
    const search = page.getByRole("combobox", { name: "Search commands" });
    await expect(search).toBeFocused();
    await page.keyboard.type("prefer");
    await expect(page.getByRole("option")).toHaveText(["Go to settings"]);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByText("Last run: settings")).toBeVisible();
    await page.keyboard.press("Meta+k");
    await expect(search).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test(`${framework}: Drawer traps focus, closes on Escape and gives focus back`, async ({
    page,
  }) => {
    await open(page, framework, "components-drawer--sides");
    const trigger = page.getByRole("button", { name: "Open left" });
    await trigger.click();
    const drawer = page.getByRole("dialog", { name: "Filters" });
    await expect(drawer).toBeVisible();
    const box = (await drawer.boundingBox())!;
    expect(box.x).toBe(0);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    expect(await drawer.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test(`${framework}: CopyButton writes to the clipboard and says Copied`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, framework, "components-copybutton--default");
    await page.getByRole("button", { name: "Copy" }).click();
    await expect(page.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      `pnpm add @mild-ui/${framework}`,
    );
  });

  test(`${framework}: ColorPicker works by keyboard`, async ({ page }) => {
    await open(page, framework, "components-colorpicker--default");
    const area = page.getByRole("slider", { name: "Saturation and brightness" });
    await area.focus();
    await page.keyboard.press("Shift+ArrowLeft");
    await expect(area).toHaveAttribute("aria-valuetext", "Saturation 65%, Brightness 80%");
    await page.keyboard.press("Tab");
    await page.keyboard.press("End");
    await expect(page.getByRole("slider", { name: "Hue" })).toHaveAttribute("aria-valuenow", "360");
    await page.keyboard.press("Tab");
    const hex = page.getByRole("textbox", { name: "Hex color" });
    await hex.fill("#10b981");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("slider", { name: "Hue" })).toHaveAttribute("aria-valuenow", "160");
    expect(await axeViolations(page, ".mild-color-picker")).toEqual([]);
  });

  test(`${framework}: MultiSelect and TagsInput`, async ({ page }) => {
    await open(page, framework, "components-multiselect--default");
    const input = page.getByRole("combobox", { name: "Skills" });
    await input.click();
    await page.keyboard.type("sv");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Remove Svelte" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Backspace");
    await expect(page.getByRole("button", { name: "Remove Svelte" })).toHaveCount(0);

    await open(page, framework, "components-tagsinput--default");
    const tags = page.getByRole("textbox", { name: "Topics" });
    await tags.click();
    await page.keyboard.type("a11y,");
    await expect(page.getByRole("button", { name: "Remove a11y" })).toBeVisible();
    await page.keyboard.type("design");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toHaveText('"design" is already added.');
  });

  test(`${framework}: TimePicker lists 00-12 and 00-59, and locks the minute at 12`, async ({
    page,
  }) => {
    await open(page, framework, "components-timepicker--default");
    await page.getByRole("button", { name: "Choose time" }).click();
    const hours = page.getByRole("listbox", { name: "Hours" });
    const minutes = page.getByRole("listbox", { name: "Minutes" });
    await expect(hours).toBeFocused();
    await expect(hours.getByRole("option")).toHaveCount(13);
    await expect(minutes.getByRole("option")).toHaveCount(60);
    await hours.getByRole("option", { name: "12" }).click();
    await expect(minutes).toBeFocused();
    await expect(minutes.getByRole("option", { name: "59" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await page.keyboard.press("Enter");
    await expect(page.getByRole("spinbutton", { name: "Hour" })).toHaveText("12");
    await expect(page.getByRole("spinbutton", { name: "Minute" })).toHaveText("00");
    await expect(page.getByRole("spinbutton", { name: "Minute" })).toHaveAttribute(
      "aria-readonly",
      "true",
    );
    await expect(page.getByRole("button", { name: "Choose time" })).toBeFocused();
  });
}
