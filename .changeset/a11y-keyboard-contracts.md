---
"@mild-ui/react": patch
---

`Button` keeps its label while `loading`: the spinner is drawn over the (faded) label instead of replacing it, so a loading button still has an accessible name, as in `@mild-ui/vue`. Found by the new axe suite (`packages/react/src/a11y.test.tsx`), which checks every shared case of every component in the light, dark and high-contrast themes; keyboard behaviour of every interactive component is now pinned by shared contracts in `packages/test-cases/src/keyboard/` and run against both frameworks.
