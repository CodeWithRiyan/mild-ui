// Shared cases for <Calendar /> (a month grid: role="grid" named by the month, one
// role="gridcell" per day named by its full date, Monday first)
import type { ComponentCases } from "../types";

const jan15 = { role: "gridcell", name: "Wednesday, January 15, 2025" };

export const calendarCases: ComponentCases = {
  component: "Calendar",
  cases: [
    {
      name: "default: the value's month, the value selected and the tab stop",
      props: { defaultValue: "2025-01-15", locale: "en-US" },
      query: { role: "grid", name: "January 2025" },
      expected: { classes: ["mild-calendar__grid"] },
      parts: [
        { query: { selector: ".mild-calendar" } },
        {
          query: jan15,
          classes: ["mild-calendar__cell"],
          attributes: { "aria-selected": "true", tabindex: "0", "data-date": "2025-01-15" },
        },
        {
          query: { role: "gridcell", name: "Thursday, January 16, 2025" },
          attributes: { tabindex: "-1" },
          absentAttributes: ["aria-selected", "aria-disabled"],
        },
        { query: { role: "button", name: "Previous month" }, classes: ["mild-calendar__nav"] },
        { query: { role: "button", name: "Next month" }, classes: ["mild-calendar__nav"] },
        { query: { role: "columnheader", name: "Monday" }, text: "Mon" },
      ],
    },
    {
      name: "min and max: days outside are disabled, and so is the way to months outside",
      props: { defaultValue: "2025-01-15", min: "2025-01-10", max: "2025-01-20", locale: "en-US" },
      query: { role: "grid", name: "January 2025" },
      parts: [
        {
          query: { role: "gridcell", name: "Thursday, January 9, 2025" },
          attributes: { "aria-disabled": "true" },
        },
        {
          query: { role: "gridcell", name: "Friday, January 10, 2025" },
          absentAttributes: ["aria-disabled"],
        },
        {
          query: { role: "button", name: "Previous month" },
          attributes: { "aria-disabled": "true" },
        },
        { query: { role: "button", name: "Next month" }, attributes: { "aria-disabled": "true" } },
      ],
    },
    {
      name: "no value: defaultMonth is shown and its first day is the tab stop",
      props: { defaultMonth: "2024-02", locale: "en-US" },
      query: { role: "grid", name: "February 2024" },
      parts: [
        {
          query: { role: "gridcell", name: "Thursday, February 1, 2024" },
          attributes: { tabindex: "0" },
          absentAttributes: ["aria-selected"],
        },
        { query: { role: "gridcell", name: "Thursday, February 29, 2024" } },
      ],
    },
    {
      name: "the names come from the locale: id-ID",
      props: { defaultValue: "2025-01-15", locale: "id-ID" },
      query: { role: "grid", name: "Januari 2025" },
      parts: [
        { query: { role: "gridcell", name: "Rabu, 15 Januari 2025" }, text: "15" },
        { query: { role: "columnheader", name: "Senin" } },
      ],
    },
  ],
};

export default calendarCases;
