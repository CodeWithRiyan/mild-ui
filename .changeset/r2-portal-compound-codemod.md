---
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/core": minor
---

Adds the overlay base. `@mild-ui/primitives/portal` resolves where an overlay mounts and keeps the overlay stack: only the topmost layer handles Escape and outside presses, and dialogs join the same stack, so a popover or menu opened from a dialog closes first. New `Portal` component in React and Vue (`container` as an element or selector, `disabled`); `Dialog` and `AlertDialog` take `container`, and `Dialog` and `ToastProvider` now render through `Portal`. `Tabs`, `Accordion` and `Dialog` also expose their parts as properties (`Tabs.List`, `Tabs.Trigger`, `Tabs.Panel`, ...); the flat exports stay. `@mild-ui/react` ships a `codemods/migrate-1.0.mjs` script with migration notes for the 1.0 renames.
