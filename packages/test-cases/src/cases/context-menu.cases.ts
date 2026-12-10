// Shared cases for <ContextMenu /> (an area with a "Project.txt" button; the menu, labelled
// "File actions": Rename, Duplicate, Delete). `open` / `defaultOpen` go to the root.
import type { ComponentCases } from "../types";

export const contextMenuCases: ComponentCases = {
  component: "ContextMenu",
  cases: [
    {
      name: "closed: the area renders its content, and no menu",
      props: {},
      query: { selector: ".mild-context-menu-trigger" },
      expected: { text: "Project.txt" },
      parts: [{ query: { role: "button", name: "Project.txt" } }],
    },
    {
      name: "open: a menu with the context menu surface",
      props: { defaultOpen: true },
      query: { role: "menu", name: "File actions" },
      expected: {
        classes: ["mild-menu", "mild-context-menu"],
        attributes: { "data-state": "open" },
      },
      parts: [{ query: { role: "menuitem", name: "Rename" }, classes: ["mild-menu__item"] }],
    },
  ],
};

export default contextMenuCases;
