# @mild-ui/tokens

Design tokens for [mild-ui](https://github.com/CodeWithRiyan/mild-ui) as plain JSON. They hold the same values as the SCSS tokens in `@mild-ui/core`, so tools that don't read Sass (Style Dictionary, Figma plugins, JS theming, docs) can use them.

```bash
npm install @mild-ui/tokens
```

## Layers

| Layer        | Path               | What it holds                                                           |
| ------------ | ------------------ | ----------------------------------------------------------------------- |
| `primitives` | `src/primitives/*` | Raw values: palettes, spacing, type scale, radius, shadows, motion      |
| `semantics`  | `src/semantics/*`  | Named roles that point at primitives (`primary`, `danger`, transitions) |
| `components` | `src/components/*` | Per-component tokens that point at semantics (`button`, `input`, ...)   |

| File                      | Top-level groups                                                                                                                                                            |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `primitives/colors`       | `color.{blue,gray,red,green,yellow}.{50…950}`                                                                                                                               |
| `primitives/typography`   | `font.family`, `font.size`, `font.weight`, `line-height`, `letter-spacing`                                                                                                  |
| `primitives/spacing`      | `space`, `space-base`                                                                                                                                                       |
| `primitives/dimensions`   | `dimension` (fractional widths such as `1-2` = `50%`)                                                                                                                       |
| `primitives/elevation`    | `shadow`                                                                                                                                                                    |
| `primitives/radius`       | `radius`                                                                                                                                                                    |
| `primitives/breakpoints`  | `breakpoint`                                                                                                                                                                |
| `primitives/animation`    | `duration`, `easing`                                                                                                                                                        |
| `primitives/borders`      | `border-width`, `outline-width`, `ring-offset-width`                                                                                                                        |
| `semantics/colors`        | `color.{primary,secondary,success,warning,danger,error}.{50…950}`                                                                                                           |
| `semantics/animation`     | `transition`                                                                                                                                                                |
| `semantics/light`         | `background`, `foreground`, `muted(-foreground)`, `border`, `input`, `ring`, `card(-foreground)`, `popover(-foreground)`, `accent(-foreground)`, `destructive(-foreground)` |
| `semantics/dark`          | Same roles as `semantics/light`                                                                                                                                             |
| `semantics/high-contrast` | Same roles as `semantics/light`, plus the palette shades and component tokens this theme overrides                                                                          |
| `components/<name>`       | `component.<name>`, one file per `@mild-ui/core` component partial (`components/button` is `component.button`)                                                              |

## Format

The files use the [Design Tokens Community Group](https://www.designtokens.org/) layout. Every token is an object with a `$value`. Groups can set `$type` and `$description`, and the tokens inside a group inherit its `$type`.

```json
{
  "color": {
    "blue": {
      "$type": "color",
      "500": { "$value": "#0ea5e9" }
    }
  }
}
```

Values are CSS strings as `@mild-ui/core` emits them (`"0.25rem"`, `"150ms"`, `"cubic-bezier(0.4, 0, 0.2, 1)"`). There are two exceptions: font weights and line heights are numbers, and font families are arrays. Shadows, easings, transitions and percentage dimensions are plain CSS strings, so they have no `$type`.

Semantic tokens refer to primitives with `{group.path}` references. A semantic file has to be resolved together with the primitives it refers to:

```json
{ "color": { "primary": { "500": { "$value": "{color.blue.500}" } } } }
```

```json
{ "transition": { "colors": { "$value": "color {duration.150} {easing.in-out}" } } }
```

## Usage

Each file is exported without its `.json` extension:

```js
import colors from "@mild-ui/tokens/primitives/colors" with { type: "json" };
import button from "@mild-ui/tokens/components/button" with { type: "json" };

colors.color.blue[500].$value; // "#0ea5e9"
button.component.button.solid.primary.background.$value; // "{color.accent}"
```

With Style Dictionary, point `source` at the package so references are resolved across layers. Take one theme file (they define the same keys), and note that the stock `name/kebab` transform keeps the `component` group in component token names (`--component-button-...`); `style-dictionary.config.mjs` shows the `name/mild` transform that drops it.

```js
const tokens = "node_modules/@mild-ui/tokens/src";

export default {
  source: [
    `${tokens}/primitives/*.json`,
    `${tokens}/semantics/{colors,animation,light}.json`,
    `${tokens}/components/*.json`,
  ],
  platforms: {
    css: { transformGroup: "css", files: [{ destination: "tokens.css", format: "css/variables" }] },
  },
};
```

## Build

`pnpm build` runs [Style Dictionary](https://styledictionary.com/) (`style-dictionary.config.mjs`) over `src/**/*.json` and writes:

| File                | Contents                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `dist/tokens.css`   | CSS custom properties (`--mild-*`) in `:root`, aliases as `var(...)`, then `[data-theme="dark"]` and `[data-theme="high-contrast"]` blocks |
| `dist/_tokens.scss` | The same variables as Sass (`$mild-*`, `!default`), importable by `@mild-ui/core`                                                          |
| `dist/tokens.json`  | The same values, flattened to `{ "mild-color-primary-500": "#0ea5e9", ... }`, plus `"dark:<name>"` and `"high-contrast:<name>"` keys       |
| `dist/tokens.ts`    | The same values, nested like the source JSON, as `export const tokens = {...} as const`                                                    |

`:root` holds the primitives, the semantic colors and transitions, the default theme's roles (`semantics/light.json`) and every component token. Component tokens come out like any other token, minus their `component` group: `component.button.solid.primary.background` is `--mild-button-solid-primary-background` in `tokens.css`, `$mild-button-solid-primary-background` in `_tokens.scss` and `mild-button-solid-primary-background` in `tokens.json`.

All four are generated from the same resolved tokens, so `--mild-color-primary-500`, `mild-color-primary-500` and `tokens.color.primary["500"]` are always the same value. One cosmetic difference: Style Dictionary quotes multi-word font names (`'Segoe UI'`), `@mild-ui/core`'s own Sass build does not; both are valid CSS.

These exports resolve to the built files:

```js
import "@mild-ui/tokens/css"; // dist/tokens.css
import tokens from "@mild-ui/tokens/json"; // dist/tokens.json
import { tokens } from "@mild-ui/tokens/ts"; // dist/tokens.ts
```

```scss
@use "@mild-ui/tokens/scss" as tokens; // dist/_tokens.scss
```

## Themes and contrast

`src/semantics/{light,dark,high-contrast}.json` each define the same 15 roles (`background`, `foreground`, `muted`, `muted-foreground`, `border`, `input`, `ring`, `card`, `card-foreground`, `popover`, `popover-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground`). `light.json` and `dark.json` mirror `packages/core/src/sass/themes/{light,dark}.scss`, except where a value was changed to pass the checks below (each changed token's `$description` says what and why).

How they are built (`style-dictionary.config.mjs`):

- `light.json` is the default theme: its roles go into `:root` with everything else.
- `dark.json` and `high-contrast.json` are emitted as `[data-theme="dark"]` and `[data-theme="high-contrast"]` blocks in `tokens.css`, each re-declaring only what its file defines. Everything that refers to those tokens, component tokens included, follows through `var()`. In `tokens.json`, every token whose resolved value differs under a theme gets a `"<theme>:<name>"` entry next to its default, so `tokens["dark:mild-button-solid-primary-background"] ?? tokens["mild-button-solid-primary-background"]` is the themed value.
- `@mild-ui/core` generates `src/sass/themes/high-contrast.scss` from `high-contrast.json`. Its dark theme is still its own `themes/dark.scss`: besides the roles it re-maps the whole gray scale, which `dark.json` does not describe, and some `dark.json` roles were changed to pass the contrast check (see their `$description`).

Besides the 15 roles, `high-contrast.json` overrides what the components draw on white or behind white text and is too light for it: the brand accent (`color.accent`, `-hover`, `-active`) and the 500–700 shades of `color.success`, `color.danger`/`color.error` and `color.warning.600` move to the dark end of their hue, and a `component` group overrides the few component tokens those shades cannot cover (info fills and icons, the gray solid button, secondary button text, the hover and pressed fills of the solid warning button, which carry dark text). Its `accent` role is a light gray with black text: components draw `foreground` and `muted-foreground` on `accent` (hover rows, highlighted options), and those are black in this theme.

Two checks keep the themes honest:

- `scripts/check-contrast.ts` (`pnpm --filter @mild-ui/tokens test`, part of the root `pnpm test`) checks the pairs a UI renders text or a boundary on, in every theme file:

  | Pair                                     | Kind | Minimum (WCAG)         |
  | ---------------------------------------- | ---- | ---------------------- |
  | `foreground` / `background`              | text | 4.5:1 (1.4.3 AA)       |
  | `muted-foreground` / `background`        | text | 4.5:1                  |
  | `muted-foreground` / `muted`             | text | 4.5:1                  |
  | `card-foreground` / `card`               | text | 4.5:1                  |
  | `popover-foreground` / `popover`         | text | 4.5:1                  |
  | `accent-foreground` / `accent`           | text | 4.5:1                  |
  | `destructive-foreground` / `destructive` | text | 4.5:1                  |
  | `border` / `background`                  | ui   | 3:1 (1.4.11, non-text) |
  | `input` / `background`                   | ui   | 3:1                    |
  | `ring` / `background`                    | ui   | 3:1                    |

  It resolves every `{color...}` reference, prints each ratio against its minimum (and whether it also clears the AAA 7:1 bar for text), and exits non-zero if anything is below its minimum.

- `packages/react/src/theme-contrast.test.ts` reads the built `tokens.json` and checks every foreground/background pair in the high-contrast theme, semantic and component tokens alike, against 4.5:1. Pairs come from the names (see "Component tokens" below): a `*-foreground` is checked on the nearest `*-background` up its name (`mild-toast-info-icon-foreground` on `mild-toast-background`, and at the top on `mild-background`, the page), and a `*-background` against the nearest `*-foreground` up its name; translucent backgrounds are composited first.

## Component tokens

`src/components/<name>.json` holds the tokens of `packages/core/src/sass/components/_<name>.scss`, under `component.<name>`. The partial reads nothing else: the `mild/component-tokens-only` Stylelint rule in `@mild-ui/core` rejects any `var(--mild-*)` outside `--mild-<name>-*`. Every token points at a semantic token (or a primitive, where there is no semantic one: the gray scale, the blue info color, black/white overlays).

Names are `<part>.<variant>.<state>.<property>`, each segment optional:

- Surfaces: `background`, `foreground`, `border`, `focus` (a field's border and glow while focused), `ring` (the keyboard focus ring) and `radius`. At the top level they are the component's main surface (`input.background`, `card.radius`); nested they belong to a part, variant or state (`select.item.highlighted.background`, `button.outline.danger.hover.background`).
- A part or state inherits the surface of the name above it, which is what the contrast test relies on: `accordion.content.foreground` is drawn on `accordion.background` unless there is an `accordion.content.background`. Only surfaces that carry text are called `background`.
- Colors without text on them are named for what they are: `fill` (bars, dots, tracks, thumbs), `overlay` and `scrim` (translucent layers), `separator`, gradient `start`/`end`.
- The scale values a partial uses (spacing, type, radius, shadows, motion, border and focus widths) are aliases named after the global token: `button.space-4` is `{space.4}`, `card.shadow-md` is `{shadow.md}`. Override one to change that component only.
- `--mild-card-foreground` is the semantic `card-foreground` role itself, so `component.card` has no `foreground`. Layout-only components (`box`, `flex`, `grid`, `stack`, `aspect-ratio`) paint no surface and have no tokens.

## Naming differences from `@mild-ui/core`

Most token paths match the CSS custom property names in `@mild-ui/core` (`color.blue.500` is `--mild-color-blue-500`, `component.button.radius` is `--mild-button-radius`: the `component` group is not part of the name). The exception is `dimension.*`. Core emits these as `--mild-space-*`, the same prefix as the spacing scale. Here they get their own group so they don't collide with `space.1-5`, `space.2-5` and `space.3-5`.

## License

MIT
