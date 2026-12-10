// packages/react/src/theme-contrast.test.ts
//
// WCAG contrast of every foreground/background pair in the high-contrast theme
// (<html data-theme="high-contrast">), computed from the built @mild-ui/tokens/tokens.json.
//
// tokens.json is a flat { "mild-<name>": value } map of the default theme, plus a
// "high-contrast:mild-<name>" entry for every token whose value the high-contrast theme changes
// (component tokens included). So a token's high-contrast value is the prefixed entry if there
// is one, else the plain one: the same cascade as the [data-theme="high-contrast"] block in CSS.
//
// Pairs come from the token names (see packages/tokens/README.md, "Component tokens"):
//   - every *-foreground is drawn on the nearest *-background up its name:
//     mild-toast-info-icon-foreground -> mild-toast-info-icon-background? mild-toast-info-background?
//     mild-toast-background (found). At the top that is mild-background, the page itself.
//     Semantic roles pair the same way: mild-muted-foreground on mild-muted.
//   - every *-background carries the nearest *-foreground up its name, so a hover or checked
//     background with no text color of its own is checked against the text it inherits.
//   - a translucent background is composited over the next background up its name first.
// Every pair must reach 4.5:1 (WCAG 2.x 1.4.3 AA for normal text).
//
// @mild-ui/tokens is built by vitest.global-setup.ts before the tests run.
import tokens from "@mild-ui/tokens/tokens.json";
import { describe, expect, it } from "vitest";

const THEME = "high-contrast";
const MINIMUM = 4.5;

const map = tokens as Record<string, string | number | string[]>;
const names = Object.keys(map).filter((key) => !key.includes(":"));

type RGBA = [number, number, number, number];

function parseColor(value: unknown): RGBA | null {
  if (typeof value !== "string") return null;
  const text = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
  if (hex) {
    const digits =
      hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1];
    const channel = (index: number) => Number.parseInt(digits.slice(index, index + 2), 16);
    return [channel(0), channel(2), channel(4), digits.length === 8 ? channel(6) / 255 : 1];
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/.exec(
    text,
  );
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : Number.parseFloat(rgb[4]);
    return [
      Number(rgb[1]),
      Number(rgb[2]),
      Number(rgb[3]),
      rgb[4]?.endsWith("%") ? alpha / 100 : alpha,
    ];
  }
  if (text === "transparent") return [0, 0, 0, 0];
  return null;
}

/** The token's value in the high-contrast theme. */
const themed = (name: string) => map[`${THEME}:${name}`] ?? map[name];
const colorOf = (name: string) => (name in map ? parseColor(themed(name)) : null);

/** "mild-a-b-c" -> ["mild-a-b", "mild-a", "mild"]: the prefixes a name inherits a surface from. */
function ancestors(prefix: string): string[] {
  const parts = prefix.split("-");
  return parts.slice(1).map((_, index) => parts.slice(0, parts.length - 1 - index).join("-"));
}

/**
 * The background a `<prefix>-foreground` is drawn on: `<prefix>-background`, else the bare
 * `<prefix>` (how semantic roles pair: mild-muted-foreground on mild-muted), else the nearest
 * `*-background` up the name, which ends at mild-background (the page).
 */
function backgroundFor(prefix: string): string | undefined {
  if (colorOf(`${prefix}-background`)) return `${prefix}-background`;
  if (colorOf(prefix)) return prefix;
  return ancestors(prefix)
    .map((ancestor) => `${ancestor}-background`)
    .find((candidate) => colorOf(candidate));
}

/** The text a `<prefix>-background` carries: the nearest `*-foreground` at or above `prefix`. */
function foregroundFor(prefix: string): string | undefined {
  return [prefix, ...ancestors(prefix)]
    .map((candidate) => `${candidate}-foreground`)
    .find((candidate) => colorOf(candidate));
}

/** What a background token sits on: the nearest `*-background` above it. */
function underlying(background: string): string | undefined {
  const prefix = background.endsWith("-background")
    ? background.slice(0, -"-background".length)
    : background;
  return ancestors(prefix)
    .map((ancestor) => `${ancestor}-background`)
    .find((candidate) => colorOf(candidate));
}

/** Opaque color of a background token, translucent ones composited over what is underneath. */
function opaque(background: string): [number, number, number] {
  const [r, g, b, a] = colorOf(background) as RGBA;
  if (a >= 1) return [r, g, b];
  const below = underlying(background);
  const [br, bg, bb] = below ? opaque(below) : [255, 255, 255];
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const linear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(foreground: string, background: string): number {
  const bg = opaque(background);
  const [r, g, b, a] = colorOf(foreground) as RGBA;
  const fg: [number, number, number] = [
    r * a + bg[0] * (1 - a),
    g * a + bg[1] * (1 - a),
    b * a + bg[2] * (1 - a),
  ];
  const [lighter, darker] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const pairs = new Map<string, [string, string]>();
for (const name of names) {
  if (!colorOf(name)) continue;
  if (name.endsWith("-foreground")) {
    const background = backgroundFor(name.slice(0, -"-foreground".length));
    if (background) pairs.set(`${name} on ${background}`, [name, background]);
  } else if (name.endsWith("-background")) {
    const foreground = foregroundFor(name.slice(0, -"-background".length));
    if (foreground) pairs.set(`${foreground} on ${name}`, [foreground, name]);
  }
}

describe(`${THEME} theme contrast (from @mild-ui/tokens/tokens.json)`, () => {
  it("has high-contrast values to check", () => {
    expect(Object.keys(map).some((key) => key.startsWith(`${THEME}:`))).toBe(true);
    expect(pairs.size).toBeGreaterThan(100);
  });

  it.each([...pairs].map(([label, [fg, bg]]) => [label, fg, bg] as const))(
    "%s",
    (_label, foreground, background) => {
      const ratio = contrast(foreground, background);
      expect(
        Number(ratio.toFixed(2)),
        `${foreground} (${themed(foreground)}) on ${background} (${themed(background)})`,
      ).toBeGreaterThanOrEqual(MINIMUM);
    },
  );
});
