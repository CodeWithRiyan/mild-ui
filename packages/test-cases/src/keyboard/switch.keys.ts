// Keyboard contract of <Switch> (APG switch): a tab stop; Space and Enter toggle it.
import type { ComponentKeyboard } from "../types";

const wifi = { role: "switch", name: "Wi-Fi" };

export const switchKeys: ComponentKeyboard = {
  component: "Switch",
  scenarios: [
    {
      name: "Space and Enter toggle it",
      props: { label: "Wi-Fi" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: wifi, state: [{ ...wifi, attributes: { "aria-checked": "false" } }] },
        },
        { key: "Space", expect: { state: [{ ...wifi, attributes: { "aria-checked": "true" } }] } },
        { key: "Enter", expect: { state: [{ ...wifi, attributes: { "aria-checked": "false" } }] } },
      ],
    },
  ],
};

export default switchKeys;
