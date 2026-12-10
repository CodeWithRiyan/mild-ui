// Keyboard contract of <Accordion> (WAI-ARIA APG accordion): every header is a tab stop; Enter
// or Space toggles its panel; Arrow Down/Up move between headers and wrap; Home/End jump.
// Rendered with items "Item A" and "Item B" (test-utils/case-renderers).
import type { ComponentKeyboard } from "../types";

const itemA = { role: "button", name: "Item A" };
const itemB = { role: "button", name: "Item B" };

export const accordionKeys: ComponentKeyboard = {
  component: "Accordion",
  scenarios: [
    {
      name: "Tab reaches the first header; Enter and Space toggle its panel",
      props: {},
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: itemA, state: [{ ...itemA, attributes: { "aria-expanded": "false" } }] },
        },
        {
          key: "Enter",
          expect: { focus: itemA, state: [{ ...itemA, attributes: { "aria-expanded": "true" } }] },
        },
        {
          key: "Space",
          expect: { focus: itemA, state: [{ ...itemA, attributes: { "aria-expanded": "false" } }] },
        },
        { key: "Tab", expect: { focus: itemB } },
      ],
    },
    {
      name: "Arrow keys move between headers and wrap; Home and End jump",
      props: {},
      steps: [
        { key: "ArrowDown", from: itemA, expect: { focus: itemB } },
        { key: "ArrowDown", expect: { focus: itemA } },
        { key: "ArrowUp", expect: { focus: itemB } },
        { key: "Home", expect: { focus: itemA } },
        { key: "End", expect: { focus: itemB } },
      ],
    },
  ],
};

export default accordionKeys;
