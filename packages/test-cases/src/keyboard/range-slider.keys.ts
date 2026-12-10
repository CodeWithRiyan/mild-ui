// Keyboard contract of <RangeSlider> (APG multi-thumb slider): each thumb is a tab stop and
// moves like a slider, but only up to the other thumb: they never cross.
import type { ComponentKeyboard, KeyState } from "../types";

const low = { role: "slider", name: "Minimum" };
const high = { role: "slider", name: "Maximum" };
const values = (a: string, b: string): KeyState[] => [
  { ...low, attributes: { "aria-valuenow": a, "aria-valuemax": b } },
  { ...high, attributes: { "aria-valuenow": b, "aria-valuemin": a } },
];

export const rangeSliderKeys: ComponentKeyboard = {
  component: "RangeSlider",
  scenarios: [
    {
      name: "each thumb moves up to the other, never past it",
      props: { "aria-label": "Price", defaultValue: [20, 80] },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: low, state: values("20", "80") } },
        { key: "ArrowRight", expect: { state: values("21", "80") } },
        {
          key: "End",
          expect: { state: values("80", "80"), lastCall: { onValueChange: [80, 80] } },
        },
        { key: "ArrowRight", expect: { state: values("80", "80") } },
        { key: "Tab", expect: { focus: high } },
        { key: "Home", expect: { state: values("80", "80") } },
        { key: "PageUp", expect: { state: values("80", "90") } },
        { key: "Shift+Tab", expect: { focus: low } },
        { key: "Home", expect: { state: values("0", "90"), lastCall: { onValueChange: [0, 90] } } },
      ],
    },
  ],
};

export default rangeSliderKeys;
