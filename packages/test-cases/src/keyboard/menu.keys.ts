// Keyboard contract of <Menu> (WAI-ARIA menu button + menu): Enter, Space and ArrowDown open the
// menu on its first item, ArrowUp on its last; ArrowDown / ArrowUp move and wrap, Home / End
// jump, typing moves to the next item starting with the typed text; Enter activates and closes,
// Space toggles checkbox and radio items in place; ArrowRight opens a submenu and ArrowLeft
// closes it; Escape closes the innermost menu and focus goes back; Tab closes the menu.
// Rendered like the shared cases: Rename, Duplicate, Share > (Email, Copy link), Show grid
// (checked), Size: Small, Large (checked), Delete (disabled). `onSelect` is called by the plain
// items with their name in lower case.
import type { ComponentKeyboard } from "../types";

const trigger = { role: "button", name: "Actions" };
const item = (name: string) => ({ role: "menuitem", name });
const expanded = (value: "true" | "false") => ({
  ...trigger,
  attributes: { "aria-expanded": value },
});

export const menuKeys: ComponentKeyboard = {
  component: "Menu",
  scenarios: [
    {
      name: "Enter opens on the first item; arrows wrap, Home / End jump, typeahead finds items",
      props: {},
      steps: [
        { key: "Tab", from: "start", expect: { focus: trigger, state: [expanded("false")] } },
        { key: "Enter", expect: { focus: item("Rename"), state: [expanded("true")] } },
        { key: "ArrowDown", expect: { focus: item("Duplicate") } },
        { key: "ArrowUp", expect: { focus: item("Rename") } },
        { key: "ArrowUp", expect: { focus: item("Delete") } },
        { key: "ArrowDown", expect: { focus: item("Rename") } },
        { key: "End", expect: { focus: item("Delete") } },
        { key: "Home", expect: { focus: item("Rename") } },
        { key: "s", expect: { focus: item("Share") } },
        { key: "s", expect: { focus: { role: "menuitemcheckbox", name: "Show grid" } } },
        { key: "Escape", expect: { focus: trigger, state: [expanded("false")] } },
      ],
    },
    {
      name: "ArrowDown and ArrowUp on the button open on the first and the last item",
      props: {},
      steps: [
        { key: "ArrowDown", from: trigger, expect: { focus: item("Rename") } },
        { key: "Escape", expect: { focus: trigger } },
        { key: "ArrowUp", expect: { focus: item("Delete") } },
        { key: "Escape", expect: { focus: trigger } },
        { key: "Space", expect: { focus: item("Rename"), state: [expanded("true")] } },
      ],
    },
    {
      name: "Enter activates and closes; Space toggles checkbox and radio items in place",
      props: {},
      handlers: ["onSelect"],
      steps: [
        { key: "Enter", from: trigger, expect: { focus: item("Rename") } },
        {
          key: "Enter",
          expect: {
            focus: trigger,
            state: [expanded("false")],
            calls: { onSelect: 1 },
            lastCall: { onSelect: "rename" },
          },
        },
        { key: "Enter", expect: { focus: item("Rename") } },
        { key: "ArrowDown", expect: { focus: item("Duplicate") } },
        { key: "ArrowDown", expect: { focus: item("Share") } },
        { key: "ArrowDown", expect: { focus: { role: "menuitemcheckbox", name: "Show grid" } } },
        {
          key: "Space",
          expect: {
            focus: { role: "menuitemcheckbox", name: "Show grid" },
            state: [
              {
                role: "menuitemcheckbox",
                name: "Show grid",
                attributes: { "aria-checked": "false" },
              },
            ],
          },
        },
        { key: "ArrowDown", expect: { focus: { role: "menuitemradio", name: "Small" } } },
        {
          key: "Space",
          expect: {
            focus: { role: "menuitemradio", name: "Small" },
            state: [
              { role: "menuitemradio", name: "Small", attributes: { "aria-checked": "true" } },
              { role: "menuitemradio", name: "Large", attributes: { "aria-checked": "false" } },
            ],
          },
        },
        { key: "End", expect: { focus: item("Delete") } },
        {
          key: "Enter",
          expect: { focus: item("Delete"), state: [expanded("true")], calls: { onSelect: 1 } },
        },
        {
          key: "Tab",
          expect: { state: [expanded("false")], calls: { onSelect: 1 } },
        },
      ],
    },
    {
      name: "ArrowRight opens a submenu on its first item, ArrowLeft and Escape close it",
      props: {},
      steps: [
        { key: "Enter", from: trigger, expect: { focus: item("Rename") } },
        { key: "ArrowDown", expect: { focus: item("Duplicate") } },
        { key: "ArrowDown", expect: { focus: item("Share") } },
        {
          key: "ArrowRight",
          expect: {
            focus: item("Email"),
            state: [{ ...item("Share"), attributes: { "aria-expanded": "true" } }],
          },
        },
        { key: "ArrowDown", expect: { focus: item("Copy link") } },
        { key: "ArrowDown", expect: { focus: item("Email") } },
        {
          key: "ArrowLeft",
          expect: {
            focus: item("Share"),
            state: [{ ...item("Share"), attributes: { "aria-expanded": "false" } }],
          },
        },
        { key: "ArrowRight", expect: { focus: item("Email") } },
        { key: "Escape", expect: { focus: item("Share"), state: [expanded("true")] } },
        { key: "Escape", expect: { focus: trigger, state: [expanded("false")] } },
      ],
    },
  ],
};

export default menuKeys;
