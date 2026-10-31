---
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/core": minor
---

Adds the first advanced overlays, in React and Vue: `Popover`, `HoverCard`, `Menu` (with `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuLabel`, `MenuSeparator` and nested `MenuSub`) and `ContextMenu` (right-click and Shift+F10). They sit on two new primitives, `@mild-ui/primitives/popover` (focus in, focus back, Tab out, hover intent) and `@mild-ui/primitives/menu` (roving focus, type-ahead, submenus, close requests), and reuse the positioner (flip and shift at every viewport edge) and the overlay stack, so a popover or menu opened from a dialog closes before the dialog does.
