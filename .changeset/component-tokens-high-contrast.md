---
"@mild-ui/tokens": minor
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
---

Component tokens and a high-contrast theme.

- `@mild-ui/tokens`: every core component has a `src/components/<name>.json` (exported as `@mild-ui/tokens/components/<name>`) that maps its surfaces (background, foreground, border, focus, ring, radius, per part, variant and state) and the scale values it uses to semantic tokens. They build to `--mild-<name>-*` in `tokens.css`, `$mild-<name>-*` in `_tokens.scss` and `mild-<name>-*` in `tokens.json`. The default theme's roles (`semantics/light.json`) are now part of the build, and `semantics/high-contrast.json` is emitted as a `[data-theme="high-contrast"]` block in `tokens.css` and as `"high-contrast:<name>"` entries in `tokens.json`. The high-contrast theme now also darkens the brand accent and the success, danger and warning text/fill shades, overrides a few component tokens, and uses a light `accent` surface with black text, so every foreground/background pair reaches 4.5:1. New primitives: `border-width`, `outline-width`, `ring-offset-width`.
- `@mild-ui/core`: each component partial reads only its own `--mild-<component>-*` tokens (declared in `:root` and on every `[data-theme]` element, generated from `@mild-ui/tokens`; enforced by the `mild/component-tokens-only` Stylelint rule). Light and dark render as before. New `[data-theme="high-contrast"]` theme, in the full stylesheet and as `@mild-ui/core/themes/high-contrast`. The ScrollArea's internal `--mild-scrollbar-*` properties are renamed `--mild-scroll-area-scrollbar-*`, and the `focus-ring` and `interactive-transitions` mixins now take the component name.
- `@mild-ui/react`, `@mild-ui/vue`: `ThemeProvider`, `ColorModeScript` and `getColorModeScript` accept the `"high-contrast"` color mode (`data-theme="high-contrast"`, light `color-scheme`), and the color-mode context has an `isHighContrast` flag. React's button focus ring now reads the button's ring tokens.
