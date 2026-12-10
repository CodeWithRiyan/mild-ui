// Keyboard contract of <Tooltip> (APG tooltip): focusing the trigger shows the tooltip at once;
// Escape hides it while focus stays; Tab away hides it. Rendered around a "Save" button.
import type { ComponentKeyboard } from "../types";

const save = { role: "button", name: "Save" };
const tip = { selector: '[role="tooltip"]' };

export const tooltipKeys: ComponentKeyboard = {
  component: "Tooltip",
  scenarios: [
    {
      name: "focus shows it, Escape hides it, focus stays",
      props: { label: "Save your changes" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: save, state: [{ ...tip, attributes: { hidden: null } }] },
        },
        { key: "Escape", expect: { focus: save, state: [{ ...tip, attributes: { hidden: "" } }] } },
      ],
    },
  ],
};

export default tooltipKeys;
