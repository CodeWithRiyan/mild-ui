---
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/tokens": minor
---

Finish the token layer. Components now read a tone tier (`--mild-tone-<neutral|danger|success|warning|info>-<step>`) instead of palette variables, z-index values come from `--mild-z-*` tokens, and every animated component honours `prefers-reduced-motion` through one mixin. A `high-contrast` theme ships in the stylesheet (`@mild-ui/core/themes/high-contrast`, `[data-theme="high-contrast"]`) and is selectable as a color mode in `ThemeProvider` (`setColorMode("high-contrast")`, `isHighContrast`). `ScrollArea` gets a forced-colors rule. `@mild-ui/tokens` emits `dist/themes/<theme>.css` and snapshot-tests every output format.
