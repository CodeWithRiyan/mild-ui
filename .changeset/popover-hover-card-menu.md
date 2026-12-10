---
"@mild-ui/core": minor
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/tokens": minor
---

Popover, HoverCard, Menu and ContextMenu.

- `@mild-ui/primitives/popover` (new): `createPopover`, a non-modal dialog anchored to its trigger (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`): focus moves in, Escape and outside clicks close it (through the overlay stack), optional focus trap, focus back to the trigger.
- `@mild-ui/primitives/hover-card` (new): `createHoverCard`, a supplementary preview that opens after 700 ms of hover or on focus and closes 300 ms after the pointer leaves. It adds no ARIA relation to its trigger: it must never hold the only copy of important content.
- `@mild-ui/primitives/menu` (new): `createMenu`, the WAI-ARIA menu button and menu patterns: ArrowUp / ArrowDown (wrapping), Home / End, typeahead, Enter and Space (Space keeps checkbox and radio items open), submenus with ArrowRight / ArrowLeft, Escape, Tab; checkbox and radio items; disabled items stay focusable; a context-menu mode that opens at the pointer (`contextTarget`, `openAt`) or at the focused element with the menu key / Shift+F10.
- `@mild-ui/primitives/positioner`: `placeElement` also takes a rectangle (a pointer position); new `watchMoves` (follows layout shifts, once per animation frame) and `cssLength`. The tooltip, popover, hover card and menu follow their trigger through layout shifts.
- `@mild-ui/primitives/overlay-stack`: `containsAbove`; a dialog's focus trap now lets focus into an overlay opened above it (a popover or a menu opened from the dialog).
- `Popover`, `HoverCard`, `Menu` (with `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup` / `MenuRadioItem`, `MenuGroup`, `MenuLabel`, `MenuSeparator`, `MenuSub` / `MenuSubTrigger` / `MenuSubContent`) and `ContextMenu` in React and Vue. `onOpenChange` in React is `update:open` (`v-model:open`) in Vue; their content renders through `Portal`.
- `@mild-ui/core`: `_popover.scss`, `_hover-card.scss`, `_menu.scss` and `_context-menu.scss`, each reading only its own tokens.
- `@mild-ui/tokens`: `--mild-popover-*`, `--mild-hover-card-*`, `--mild-menu-*` and `--mild-context-menu-*` component tokens.
