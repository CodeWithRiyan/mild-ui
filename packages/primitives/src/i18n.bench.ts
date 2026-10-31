import { bench, describe } from "vitest";
import { formatDate, formatNumber } from "./i18n";

const ITEM_COUNT = 10_000;
const DAY_IN_MS = 86_400_000;
const START = Date.UTC(2024, 0, 1);

const dates = Array.from({ length: ITEM_COUNT }, (_, index) => new Date(START + index * DAY_IN_MS));

describe("i18n at 10,000 items", () => {
  bench("formatDate x 10,000 (id-ID)", () => {
    for (const date of dates) formatDate(date, "id-ID", { timeZone: "UTC" });
  });

  bench("formatNumber x 10,000 (en-US)", () => {
    for (let index = 0; index < ITEM_COUNT; index++) formatNumber(index * 1.5, "en-US");
  });
});
