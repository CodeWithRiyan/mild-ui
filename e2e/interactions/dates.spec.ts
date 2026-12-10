// e2e/interactions/dates.spec.ts
//
// The date and time components in a real browser set to time zones that break date code
// (Playwright's timezoneId, which is what `new Date()`, `Intl` and the components' default
// `timeZone` read), in both built Storybooks. The clock is fixed at 2025-03-10 23:30 UTC, already
// March 11 in Kiritimati and Kathmandu, still March 10 in Pago Pago and St. John's:
//
//   - the Calendar marks that zone's today, and still shows and picks the same ISO days;
//   - the DatePicker reads a typed date and picks from its calendar the same in every zone;
//   - a DateTimePicker with an explicit timeZone shows the same wall clock whatever the
//     browser's zone, and steps over New York's daylight-saving gap.
//
// The Node counterpart is scripts/test-timezones.mjs (`pnpm test:timezones`).
import { expect, test, type Page } from "@playwright/test";
import { STORYBOOKS, type Framework } from "../visual/storybook";

const NOW = new Date("2025-03-10T23:30:00.000Z");

/** The browser's zone, its offset at NOW (getTimezoneOffset), and the day it is there. */
const ZONES = [
  { zone: "Pacific/Kiritimati", offset: -840, today: "Tuesday, March 11, 2025" },
  { zone: "Pacific/Pago_Pago", offset: 660, today: "Monday, March 10, 2025" },
  { zone: "America/St_Johns", offset: 150, today: "Monday, March 10, 2025" },
  { zone: "Asia/Kathmandu", offset: -345, today: "Tuesday, March 11, 2025" },
  // Indonesia: WIB, WITA, WIT.
  { zone: "Asia/Jakarta", offset: -420, today: "Tuesday, March 11, 2025" },
  { zone: "Asia/Makassar", offset: -480, today: "Tuesday, March 11, 2025" },
  { zone: "Asia/Jayapura", offset: -540, today: "Tuesday, March 11, 2025" },
];

async function open(page: Page, framework: Framework, id: string) {
  const { port, base } = STORYBOOKS[framework];
  await page.clock.setFixedTime(NOW);
  await page.goto(`http://127.0.0.1:${port}${base}iframe.html?id=${id}&viewMode=story`, {
    waitUntil: "networkidle",
  });
  await page.waitForFunction(() => document.body.classList.contains("sb-show-main"));
}

for (const { zone, offset, today } of ZONES) {
  test.describe(`browser in ${zone}`, () => {
    test.use({ timezoneId: zone });

    for (const framework of ["react", "vue"] as const) {
      test(`${framework}: Calendar marks today there and picks the same ISO day`, async ({
        page,
      }) => {
        await open(page, framework, "components-calendar--controlled");
        // The browser runs in the zone (Chromium may name it by an alias, "Asia/Katmandu").
        expect(await page.evaluate(() => new Date().getTimezoneOffset())).toBe(offset);
        const grid = page.getByRole("grid", { name: "March 2025" });
        await expect(grid.getByRole("gridcell", { name: today })).toHaveAttribute(
          "aria-current",
          "date",
        );
        await expect(page.locator('[aria-current="date"]')).toHaveCount(1);
        const tenth = grid.getByRole("gridcell", { name: "Monday, March 10, 2025" });
        await expect(tenth).toHaveAttribute("aria-selected", "true");
        await tenth.click();
        await page.keyboard.press("ArrowRight");
        await expect(grid.getByRole("gridcell", { name: "Tuesday, March 11, 2025" })).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page.getByText("Picked: 2025-03-11")).toBeVisible();
        await page.keyboard.press("PageDown");
        await expect(page.getByRole("grid", { name: "April 2025" })).toBeVisible();
        await expect(page.getByRole("gridcell", { name: "Friday, April 11, 2025" })).toBeFocused();
      });

      test(`${framework}: DatePicker reads typed dates and picks from its calendar`, async ({
        page,
      }) => {
        await open(page, framework, "components-datepicker--controlled");
        const field = page.getByRole("textbox", { name: "Departure" });
        await expect(field).toHaveValue("3/10/2025");
        await field.fill("3/31/2025");
        await page.keyboard.press("Tab");
        await expect(page.getByText("Value: 2025-03-31")).toBeVisible();
        await expect(page.getByRole("button", { name: "Choose date" })).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("gridcell", { name: "Monday, March 31, 2025" })).toBeFocused();
        await page.keyboard.press("PageDown");
        await expect(
          page.getByRole("gridcell", { name: "Wednesday, April 30, 2025" }),
        ).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(field).toHaveValue("4/30/2025");
        await expect(page.getByText("Value: 2025-04-30")).toBeVisible();
        await expect(page.getByRole("button", { name: "Choose date" })).toBeFocused();
      });

      test(`${framework}: DateTimePicker shows each zone's wall clock, not the browser's`, async ({
        page,
      }) => {
        await open(page, framework, "components-datetimepicker--time-zones");
        // 2025-01-15 02:30 UTC on eight clocks.
        const expected: [string, string, string, string][] = [
          ["Asia/Jakarta", "1/15/2025", "09", "30"],
          ["Asia/Makassar", "1/15/2025", "10", "30"],
          ["Asia/Jayapura", "1/15/2025", "11", "30"],
          ["America/New_York", "1/14/2025", "21", "30"],
          ["Pacific/Kiritimati", "1/15/2025", "16", "30"],
          ["America/St_Johns", "1/14/2025", "23", "00"],
          ["Asia/Kathmandu", "1/15/2025", "08", "15"],
        ];
        for (const [name, date, hour, minute] of expected) {
          const group = page.getByRole("group", { name: `Date and time in ${name}` });
          await expect(group.getByRole("textbox", { name: "Date" })).toHaveValue(date);
          await expect(group.getByRole("spinbutton", { name: "Hour" })).toHaveText(hour);
          await expect(group.getByRole("spinbutton", { name: "Minute" })).toHaveText(minute);
        }
      });

      test(`${framework}: DateTimePicker steps over New York's daylight-saving gap`, async ({
        page,
      }) => {
        await open(page, framework, "components-datetimepicker--controlled");
        const hour = page.getByRole("spinbutton", { name: "Hour" });
        await expect(hour).toHaveText("01");
        await hour.focus();
        await page.keyboard.press("ArrowUp");
        // 02:30 does not exist on 2025-03-09 in New York: 03:30 EDT.
        await expect(page.getByText("Instant: 2025-03-09T07:30:00.000Z")).toBeVisible();
        await expect(hour).toHaveText("03");
        await expect(page.locator(".mild-date-time-picker__zone")).toHaveText(
          "America/New_York (GMT-4)",
        );
      });
    }
  });
}
