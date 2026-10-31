// Shared cases for <Calendar />
import type { ComponentCases } from "../types";

// Fixed dates keep the snapshots stable: March 2024 starts on a Friday, and "today" is the 13th.
const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

export const calendarCases: ComponentCases = {
  component: "Calendar",
  cases: [
    {
      name: "default is a grid named by the visible month",
      props: { defaultMonth: MARCH_9, today: TODAY },
      query: { role: "grid", name: "March 2024" },
      expected: { classes: ["mild-calendar__grid"] },
      parts: [
        {
          query: { role: "button", name: "Wednesday, March 13, 2024" },
          attributes: { "aria-current": "date", tabindex: "-1", "data-today": "" },
        },
        // The roving tab stop starts on defaultMonth, the one day that can be tabbed to.
        {
          query: { role: "button", name: "Saturday, March 9, 2024" },
          attributes: { tabindex: "0" },
        },
      ],
    },
    {
      name: "en-US starts the week on Sunday",
      props: { defaultMonth: MARCH_9, today: TODAY, locale: "en-US" },
      query: { selector: "thead th:first-child" },
      expected: { text: "Sun", attributes: { abbr: "Sunday", scope: "col" } },
    },
    {
      name: "id-ID starts the week on Monday and speaks Indonesian",
      props: { defaultMonth: MARCH_9, today: TODAY, locale: "id-ID" },
      query: { selector: "thead th:first-child" },
      expected: { text: "Sen", attributes: { abbr: "Senin" } },
      parts: [
        { query: { role: "grid", name: "Maret 2024" } },
        { query: { role: "button", name: "Bulan sebelumnya" } },
        { query: { role: "button", name: "Sabtu, 9 Maret 2024" } },
      ],
    },
    {
      name: "defaultValue marks the chosen day",
      props: { defaultValue: MARCH_9, today: TODAY },
      query: { role: "button", name: "Saturday, March 9, 2024" },
      expected: { attributes: { "data-selected": "", tabindex: "0", "data-date": "2024-03-09" } },
    },
    {
      name: "min and max disable the days outside them",
      props: {
        defaultMonth: MARCH_9,
        today: TODAY,
        min: new Date(2024, 2, 5),
        max: new Date(2024, 2, 20),
      },
      query: { role: "button", name: "Monday, March 4, 2024" },
      expected: { attributes: { "aria-disabled": "true", "data-disabled": "" } },
      parts: [
        {
          query: { role: "button", name: "Tuesday, March 5, 2024" },
          absentAttributes: ["aria-disabled"],
        },
        {
          query: { role: "button", name: "Thursday, March 21, 2024" },
          attributes: { "aria-disabled": "true" },
        },
      ],
    },
    {
      name: "days of the neighbouring month are marked outside",
      props: { defaultMonth: MARCH_9, today: TODAY },
      query: { role: "button", name: "Monday, April 1, 2024" },
      expected: { attributes: { "data-outside": "" } },
    },
    {
      name: "custom labels rename the paging buttons",
      props: { defaultMonth: MARCH_9, today: TODAY, labels: { nextMonth: "Forward" } },
      query: { role: "button", name: "Forward" },
    },
  ],
};

export default calendarCases;
