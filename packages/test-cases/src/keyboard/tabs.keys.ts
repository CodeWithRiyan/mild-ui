// Keyboard contract of <Tabs> (APG tabs, automatic activation): the selected tab is the tab
// stop; Arrow Right/Left move and select, and wrap; Home/End jump; Tab moves on to the panel.
// Rendered with the tabs "One" and "Two".
import type { ComponentKeyboard } from "../types";

const one = { role: "tab", name: "One" };
const two = { role: "tab", name: "Two" };
const selected = (tab: typeof one, value: "true" | "false") => ({
  ...tab,
  attributes: { "aria-selected": value },
});

export const tabsKeys: ComponentKeyboard = {
  component: "Tabs",
  scenarios: [
    {
      name: "arrows select the next tab and wrap; Home and End jump; Tab goes to the panel",
      props: { defaultValue: "one" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: one, state: [selected(one, "true")] } },
        {
          key: "ArrowRight",
          expect: { focus: two, state: [selected(two, "true"), selected(one, "false")] },
        },
        { key: "ArrowRight", expect: { focus: one, state: [selected(one, "true")] } },
        { key: "ArrowLeft", expect: { focus: two, state: [selected(two, "true")] } },
        { key: "Home", expect: { focus: one, state: [selected(one, "true")] } },
        { key: "End", expect: { focus: two, state: [selected(two, "true")] } },
        { key: "Tab", expect: { focus: { role: "tabpanel", name: "Two" } } },
      ],
    },
  ],
};

export default tabsKeys;
