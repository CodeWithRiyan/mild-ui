// Keyboard contract of <Calendar> (APG date grid): the month buttons, then one tab stop in the
// grid; arrows move by a day / a week, Home / End to the week's Monday / Sunday, PageUp /
// PageDown by a month (showing it), Enter and Space pick the focused day; moves stop at min / max.
import type { ComponentKeyboard } from "../types";

const cell = (name: string) => ({ role: "gridcell", name });
const grid = (name: string) => ({ role: "grid", name });
const previous = { role: "button", name: "Previous month" };
const next = { role: "button", name: "Next month" };

export const calendarKeys: ComponentKeyboard = {
  component: "Calendar",
  scenarios: [
    {
      name: "the month buttons, then the grid: arrows, Home / End, Page keys, Enter picks",
      props: { defaultValue: "2025-01-15", locale: "en-US" },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: previous } },
        { key: "Tab", expect: { focus: next } },
        { key: "Tab", expect: { focus: cell("Wednesday, January 15, 2025") } },
        { key: "ArrowRight", expect: { focus: cell("Thursday, January 16, 2025") } },
        { key: "ArrowDown", expect: { focus: cell("Thursday, January 23, 2025") } },
        { key: "ArrowLeft", expect: { focus: cell("Wednesday, January 22, 2025") } },
        { key: "Home", expect: { focus: cell("Monday, January 20, 2025") } },
        { key: "End", expect: { focus: cell("Sunday, January 26, 2025") } },
        {
          key: "PageDown",
          expect: {
            focus: cell("Wednesday, February 26, 2025"),
            state: [grid("February 2025")],
            calls: { onValueChange: 0 },
          },
        },
        { key: "PageUp", expect: { focus: cell("Sunday, January 26, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: cell("Sunday, January 26, 2025"),
            state: [
              { ...cell("Sunday, January 26, 2025"), attributes: { "aria-selected": "true" } },
            ],
            lastCall: { onValueChange: "2025-01-26" },
          },
        },
        { key: "ArrowUp", expect: { focus: cell("Sunday, January 19, 2025") } },
        {
          key: "Space",
          expect: { lastCall: { onValueChange: "2025-01-19" }, calls: { onValueChange: 2 } },
        },
      ],
    },
    {
      name: "the month buttons show another month and keep focus; the tab stop follows",
      props: { defaultValue: "2025-01-15", locale: "en-US" },
      steps: [
        { key: "Enter", from: next, expect: { focus: next, state: [grid("February 2025")] } },
        { key: "Space", expect: { focus: next, state: [grid("March 2025")] } },
        { key: "Shift+Tab", expect: { focus: previous } },
        { key: "Enter", expect: { focus: previous, state: [grid("February 2025")] } },
        { key: "Tab", expect: { focus: next } },
        { key: "Tab", expect: { focus: cell("Saturday, February 15, 2025") } },
      ],
    },
    {
      name: "moves stop at min and max, and unavailable days cannot be picked",
      props: { defaultValue: "2025-01-15", min: "2025-01-14", max: "2025-01-17", locale: "en-US" },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "ArrowDown",
          from: cell("Wednesday, January 15, 2025"),
          expect: { focus: cell("Friday, January 17, 2025") },
        },
        { key: "PageUp", expect: { focus: cell("Tuesday, January 14, 2025") } },
        { key: "Home", expect: { focus: cell("Tuesday, January 14, 2025") } },
        { key: "Enter", expect: { lastCall: { onValueChange: "2025-01-14" } } },
      ],
    },
  ],
};

export default calendarKeys;
