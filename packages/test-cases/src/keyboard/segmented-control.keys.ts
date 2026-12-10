// Keyboard contract of <SegmentedControl> (a radio group): one tab stop; arrows move the
// selection, skip disabled segments and wrap.
import type { ComponentKeyboard } from "../types";

const items = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month", disabled: true },
];
const day = { role: "radio", name: "Day" };
const week = { role: "radio", name: "Week" };

export const segmentedControlKeys: ComponentKeyboard = {
  component: "SegmentedControl",
  scenarios: [
    {
      name: "arrows move the selection, skip the disabled segment and wrap",
      props: { items, "aria-label": "Range", defaultValue: "day" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: day, state: [{ ...day, attributes: { "aria-checked": "true" } }] },
        },
        {
          key: "ArrowRight",
          expect: { focus: week, state: [{ ...week, attributes: { "aria-checked": "true" } }] },
        },
        {
          key: "ArrowRight",
          expect: { focus: day, state: [{ ...day, attributes: { "aria-checked": "true" } }] },
        },
        { key: "ArrowLeft", expect: { focus: week } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default segmentedControlKeys;
