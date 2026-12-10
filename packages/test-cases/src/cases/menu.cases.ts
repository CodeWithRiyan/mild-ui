// Shared cases for <Menu /> (an "Actions" button; the menu: Rename, Duplicate, Share > (Email,
// Copy link), a separator, Show grid (checkbox, checked), a "Size" group of radios (Small,
// Large: checked), a separator, Delete (disabled)). `open` / `defaultOpen` go to the root.
import type { ComponentCases } from "../types";

const trigger = { role: "button", name: "Actions" };

export const menuCases: ComponentCases = {
  component: "Menu",
  cases: [
    {
      name: "closed: the trigger says it opens a menu, and that it is collapsed",
      props: {},
      query: trigger,
      expected: { attributes: { "aria-haspopup": "menu", "aria-expanded": "false" } },
    },
    {
      name: "open: a menu named by its trigger, with items of every kind",
      props: { defaultOpen: true },
      query: { role: "menu", name: "Actions" },
      expected: { classes: ["mild-menu"], attributes: { "data-state": "open" } },
      parts: [
        { query: trigger, attributes: { "aria-expanded": "true" } },
        {
          query: { role: "menuitem", name: "Rename" },
          classes: ["mild-menu__item"],
          attributes: { tabindex: "-1" },
        },
        {
          query: { role: "menuitem", name: "Share" },
          attributes: { "aria-haspopup": "menu", "aria-expanded": "false" },
        },
        {
          query: { role: "menuitemcheckbox", name: "Show grid" },
          attributes: { "aria-checked": "true" },
        },
        { query: { role: "group", name: "Size" } },
        {
          query: { role: "menuitemradio", name: "Small" },
          attributes: { "aria-checked": "false" },
        },
        { query: { role: "menuitemradio", name: "Large" }, attributes: { "aria-checked": "true" } },
        {
          query: { role: "menuitem", name: "Delete" },
          classes: ["mild-menu__item--destructive"],
          attributes: { "aria-disabled": "true" },
        },
        { query: { selector: "[role='separator'].mild-menu__separator" } },
      ],
    },
  ],
};

export default menuCases;
