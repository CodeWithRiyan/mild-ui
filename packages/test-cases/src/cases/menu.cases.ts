// Shared cases for <Menu /> (a button labelled "Actions"; items Cut, Copy (disabled), Delete (danger))
import type { ComponentCases } from "../types";

export const menuCases: ComponentCases = {
  component: "Menu",
  cases: [
    {
      name: "closed: the trigger announces a menu popup and no menu is rendered",
      props: {},
      query: { role: "button", name: "Actions" },
      expected: {
        attributes: { "aria-haspopup": "menu", "aria-expanded": "false" },
        absentAttributes: ["aria-controls"],
      },
    },
    {
      name: "open: renders a named menu of items",
      props: { defaultOpen: true, label: "File actions" },
      query: { role: "menu", name: "File actions" },
      expected: { classes: ["mild-menu", "mild-menu--md"], attributes: { "data-state": "open" } },
      parts: [
        {
          query: { role: "menuitem", name: "Cut" },
          classes: ["mild-menu__item"],
          attributes: { tabindex: "-1" },
        },
        { query: { role: "menuitem", name: "Copy" }, attributes: { "aria-disabled": "true" } },
        { query: { role: "menuitem", name: "Delete" }, classes: ["mild-menu__item--danger"] },
      ],
    },
    {
      name: "size and className map onto the menu",
      props: { defaultOpen: true, size: "sm", className: "custom-menu" },
      query: { role: "menu" },
      expected: { classes: ["mild-menu--sm", "custom-menu"], absentClasses: ["mild-menu--md"] },
    },
    {
      name: "disabled keeps the menu closed",
      props: { defaultOpen: true, disabled: true },
      query: { role: "button", name: "Actions" },
      expected: { attributes: { "aria-expanded": "false" } },
    },
  ],
};

export default menuCases;
