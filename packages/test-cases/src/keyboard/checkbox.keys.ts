// Keyboard contract of <Checkbox> (APG checkbox): a tab stop; Space toggles it; a mixed
// (indeterminate) checkbox becomes checked; Enter does nothing.
import type { ComponentKeyboard } from "../types";

const box = { role: "checkbox", name: "Accept terms" };

export const checkboxKeys: ComponentKeyboard = {
  component: "Checkbox",
  scenarios: [
    {
      name: "Space toggles, Enter does not",
      props: { label: "Accept terms" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: box, state: [{ ...box, attributes: { "aria-checked": "false" } }] },
        },
        { key: "Space", expect: { state: [{ ...box, attributes: { "aria-checked": "true" } }] } },
        { key: "Enter", expect: { state: [{ ...box, attributes: { "aria-checked": "true" } }] } },
        { key: "Space", expect: { state: [{ ...box, attributes: { "aria-checked": "false" } }] } },
      ],
    },
    {
      name: "Space resolves a mixed (indeterminate) checkbox to checked",
      props: { label: "Accept terms", defaultChecked: "indeterminate" },
      steps: [
        {
          key: "Space",
          from: box,
          expect: { state: [{ ...box, attributes: { "aria-checked": "true" } }] },
        },
      ],
    },
    {
      name: "a disabled checkbox stays focusable but does not toggle",
      props: { label: "Accept terms", disabled: true },
      steps: [
        {
          key: "Space",
          from: box,
          expect: { state: [{ ...box, attributes: { "aria-checked": "false" } }] },
        },
      ],
    },
  ],
};

export default checkboxKeys;
