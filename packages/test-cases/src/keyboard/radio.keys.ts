// Keyboard contract of the radio group <Radio> (APG radio group): one tab stop (the checked
// radio, else the first); arrows move and check, and wrap; Space checks the focused radio.
import type { ComponentKeyboard } from "../types";

const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Bravo" },
  { value: "c", label: "Charlie" },
];
const alpha = { role: "radio", name: "Alpha" };
const bravo = { role: "radio", name: "Bravo" };
const charlie = { role: "radio", name: "Charlie" };
const checked = (target: typeof alpha, value: "true" | "false") => ({
  ...target,
  attributes: { "aria-checked": value },
});

export const radioKeys: ComponentKeyboard = {
  component: "Radio",
  scenarios: [
    {
      name: "arrows move the selection and wrap",
      props: { items },
      steps: [
        { key: "Tab", from: "start", expect: { focus: alpha } },
        { key: "Space", expect: { state: [checked(alpha, "true")] } },
        {
          key: "ArrowDown",
          expect: { focus: bravo, state: [checked(bravo, "true"), checked(alpha, "false")] },
        },
        { key: "ArrowRight", expect: { focus: charlie, state: [checked(charlie, "true")] } },
        { key: "ArrowDown", expect: { focus: alpha, state: [checked(alpha, "true")] } },
        { key: "ArrowUp", expect: { focus: charlie, state: [checked(charlie, "true")] } },
      ],
    },
    {
      name: "the group is one tab stop: the checked radio",
      props: { items, defaultValue: "b" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: bravo } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default radioKeys;
