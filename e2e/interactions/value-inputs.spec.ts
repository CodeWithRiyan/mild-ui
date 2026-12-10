// e2e/interactions/value-inputs.spec.ts
//
// The value inputs in a real browser, in both built Storybooks: the PinInput's auto-advance,
// Backspace and paste (with the real clipboard), the Slider's keys and a press on its track,
// and the NumberInput reading "1.500" as fifteen hundred in id-ID.
import { expect, test, type Page } from "@playwright/test";
import { STORYBOOKS, type Framework } from "../visual/storybook";

async function open(page: Page, framework: Framework, id: string) {
  const { port, base } = STORYBOOKS[framework];
  await page.goto(`http://127.0.0.1:${port}${base}iframe.html?id=${id}&viewMode=story`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
}

for (const framework of ["react", "vue"] as const) {
  test(`${framework}: PinInput auto-advances, goes back, and spreads a paste`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, framework, "components-pininput--one-time-code");
    const box = (n: number) => page.getByRole("textbox", { name: `Digit ${n} of 6` });

    await box(1).click();
    await page.keyboard.type("12");
    await expect(box(1)).toHaveValue("1");
    await expect(box(2)).toHaveValue("2");
    await expect(box(3)).toBeFocused();
    await page.keyboard.press("Backspace");
    await expect(box(2)).toBeFocused();
    await expect(box(2)).toHaveValue("");
    await expect(page.getByText("Typed: 1")).toBeVisible();

    // A whole code pasted anywhere fills every box and completes.
    await page.evaluate(() => navigator.clipboard.writeText("987 654"));
    await box(4).click();
    await page.keyboard.press("ControlOrMeta+V");
    for (const [n, digit] of [..."987654"].entries()) await expect(box(n + 1)).toHaveValue(digit);
    await expect(box(6)).toBeFocused();
    await expect(page.getByText("Complete: 987654")).toBeVisible();
  });

  test(`${framework}: Slider keys and a press on the track`, async ({ page }) => {
    await open(page, framework, "components-slider--default");
    const thumb = page.getByRole("slider", { name: "Volume" });
    await thumb.focus();
    await expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "41");
    await page.keyboard.press("PageUp");
    await expect(thumb).toHaveAttribute("aria-valuenow", "51");
    await page.keyboard.press("End");
    await expect(thumb).toHaveAttribute("aria-valuenow", "100");
    await page.keyboard.press("Home");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");

    // A press at three quarters of the track moves the thumb there.
    const track = (await page.locator(".mild-slider").boundingBox())!;
    await page.mouse.click(track.x + track.width * 0.75, track.y + track.height / 2);
    await expect(thumb).toHaveAttribute("aria-valuenow", "75");
    const thumbBox = (await thumb.boundingBox())!;
    expect(Math.abs(thumbBox.x + thumbBox.width / 2 - (track.x + track.width * 0.75))).toBeLessThan(
      2,
    );
  });

  test(`${framework}: NumberInput reads 1.500 as fifteen hundred in id-ID`, async ({ page }) => {
    await open(page, framework, "components-numberinput--locale");
    const field = page.getByRole("spinbutton", { name: "Jumlah (id-ID)" });
    await field.fill("2.500");
    await page.keyboard.press("Tab");
    await expect(field).toHaveValue("2.500");
    await expect(field).toHaveAttribute("aria-valuenow", "2500");
    await expect(page.getByText("the value is 2500.")).toBeVisible();
    await field.focus();
    await page.keyboard.press("ArrowUp");
    await expect(field).toHaveValue("2.600");
  });
}
