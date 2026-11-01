---
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/core": minor
---

Adds `Drawer`, `CommandPalette`, `Combobox` and `CopyButton`, in React and Vue. `Drawer` slides a modal dialog in from any of the four sides and reuses `Dialog`. `CommandPalette` opens with Ctrl/Cmd+K and ranks, groups and runs commands from a keyboard-driven list. `Combobox` is an autocomplete field with async options, an announced result count and a public `useCombobox` hook (`useCombobox` composable in Vue); Enter with nothing highlighted still submits the form. `CopyButton` copies text with a confirmation and a failure callback. New primitives: `@mild-ui/primitives/combobox`, `/command-palette` and `/copy`. The positioner-backed floating layer gains `matchWidth`, and the Vue `Portal` no longer relies on a template so its server render stays empty by construction.
