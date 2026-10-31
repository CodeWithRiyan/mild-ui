---
"@mild-ui/core": patch
"@mild-ui/react": patch
"@mild-ui/vue": patch
"@mild-ui/tokens": patch
---

Text and fills now meet WCAG 2.2 AA (4.5:1) in the light and dark themes, so the Storybook color-contrast gate no longer skips anything. Visible changes: the brand accent (primary buttons, checked controls, active tabs, links) moves from sky-500 to sky-700 in light and to a light sky-400 with dark text in dark; the danger, success and info tones use a darker step for solid fills and text; muted text and the destructive color are darker; solid alerts no longer fade their description. Dark scopes mirror each tone scale and remap the accent tints. A disabled `Tag` now sets `aria-disabled`. `check-contrast` also checks the accent and tone pairs.
