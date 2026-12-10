// Stylelint for the component layer: src/sass/components/**/*.scss.
//
// Components must be written in design tokens (var(--mild-*), or Sass tokens such as
// breakpoints.mild-breakpoint(sm)), never in raw values. Tokens are the only things that are
// allowed to hold literals, and they live in src/sass/tokens/ and the :root block of index.scss,
// which this config does not cover.
//
// Run with: pnpm --filter @mild-ui/core lint:styles   (also part of the root `pnpm lint`)

import { readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import stylelint from "stylelint";

const px = "px";

// mild/component-tokens-only: a component partial (_<name>.scss) reads only its own component
// tokens, var(--mild-<name>-*), which @mild-ui/tokens defines in src/components/<name>.json and
// src/sass/tokens/_components.scss declares. Semantic and primitive tokens (--mild-foreground,
// --mild-space-4, ...) are reached through those, never directly, so a component can be re-themed
// by its own tokens alone. The shared mixins take the component name for the same reason:
// `@include base.focus-ring("button")` must name the file's own component.
const componentsDir = join(dirname(fileURLToPath(import.meta.url)), "src/sass/components");
const components = readdirSync(componentsDir)
  .filter((file) => /^_.+\.scss$/.test(file))
  .map((file) => file.slice(1, -".scss".length))
  // Longest first, so --mild-input-group-* belongs to input-group, not input.
  .sort((a, b) => b.length - a.length);
// A component's own runtime property may also be the bare --mild-<name> (--mild-aspect-ratio is
// written inline by the AspectRatio component), unless that name is a semantic role: --mild-card
// and --mild-input are theme colors, not the card's or the input's own properties.
const roles = Object.keys(
  JSON.parse(
    readFileSync(join(componentsDir, "../../../../tokens/src/semantics/light.json"), "utf8"),
  ),
);
const ownerOf = (name) =>
  components.find(
    (component) =>
      name.startsWith(`${component}-`) || (name === component && !roles.includes(name)),
  );

const ruleName = "mild/component-tokens-only";
const messages = stylelint.utils.ruleMessages(ruleName, {
  foreign: (name, component) =>
    `var(--mild-${name}) is not a ${component} token: use var(--mild-${component}-*) (add it to packages/tokens/src/components/${component}.json)`,
  mixin: (argument, component) =>
    `the mixin is called for "${argument}" in the ${component} partial: pass "${component}"`,
});
const componentTokensOnly = stylelint.createPlugin(ruleName, (enabled) => (root, result) => {
  if (!enabled) return;
  const file = root.source?.input.file ?? "";
  const component = basename(file)
    .replace(/^_/, "")
    .replace(/\.scss$/, "");
  if (!components.includes(component)) return;
  const inspect = (node, text) => {
    for (const match of text.matchAll(/var\(\s*--mild-([a-z0-9-]+(?:#\{[^}]*\}[a-z0-9-]*)*)/g)) {
      if (ownerOf(match[1]) !== component) {
        stylelint.utils.report({
          ruleName,
          result,
          node,
          message: messages.foreign(match[1], component),
        });
      }
    }
  };
  root.walkDecls((decl) => inspect(decl, `${decl.prop}: ${decl.value}`));
  root.walkAtRules((atRule) => {
    inspect(atRule, atRule.params);
    if (atRule.name !== "include") return;
    const argument = /^[\w.-]+\(\s*"([^"]*)"/.exec(atRule.params)?.[1];
    if (argument !== undefined && argument !== component) {
      stylelint.utils.report({
        ruleName,
        result,
        node: atRule,
        message: messages.mixin(argument, component),
      });
    }
  });
});
componentTokensOnly.ruleName = ruleName;
componentTokensOnly.messages = messages;

export default {
  customSyntax: "postcss-scss",
  plugins: [componentTokensOnly],
  rules: {
    [ruleName]: true,

    // No color literals of any form: hex, rgb()/rgba()/hsl()/hsla(), or named colors such as
    // `white`. Use var(--mild-color-*), including --mild-color-white/black and the
    // --mild-color-{black,white}-alpha-* steps for translucent overlays.
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla"],

    // No px literals. Lengths come from var(--mild-space-*), var(--mild-radius-*),
    // var(--mild-border-width) (and calc() multiples of it), var(--mild-outline-width) and
    // var(--mild-ring-offset-width). Zero is written as `0` (length-zero-no-unit).
    "unit-disallowed-list": [
      [px],
      {
        // Agreed exception 1: media-query features. CSS custom properties cannot be used inside
        // @media, so a breakpoint without a Sass token (e.g. 480px) has to stay a literal. Where
        // a token exists, interpolate it: @media (max-width: #{breakpoints.mild-breakpoint(sm)}).
        ignoreMediaFeatureNames: { px: ["min-width", "max-width"] },
      },
    ],
    "length-zero-no-unit": true,
  },
  overrides: [
    {
      // Agreed exception 2: the accordion animates `max-height` open with a "large enough"
      // ceiling (1000px). It is a transition trick, not a design value, and there is no token for
      // it. The exception is limited to that one property in that one file.
      files: ["src/sass/components/_accordion.scss"],
      rules: {
        "unit-disallowed-list": [
          [px],
          {
            ignoreProperties: { px: ["max-height"] },
            ignoreMediaFeatureNames: { px: ["min-width", "max-width"] },
          },
        ],
      },
    },
  ],
};
