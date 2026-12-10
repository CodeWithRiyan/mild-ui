// e2e/visual/storybook.ts
//
// Visual regression of the built Storybooks. Every generated spec (one per story file, see
// generate-specs.mjs) calls storyFileSuite(), which reads that file's stories from the Storybook
// index and takes one full-page screenshot per story and theme:
//
//   e2e/__screenshots__/<project>/visual/<framework>/<StoryFile>.spec.ts/<story-id>--<theme>.png
//
// Rendering is made deterministic: a fixed viewport (playwright.config.ts), animations and
// transitions stopped and the caret hidden (toHaveScreenshot), requests to other hosts blocked
// (external images fall back the same way every run), and the fonts loaded from npm instead of
// whatever the machine has installed: Inter and JetBrains Mono, the first entries of the core
// font stacks (--mild-font-family-sans / -mono).
//
// VISUAL_THEMES picks the themes (comma-separated; default "light,dark,high-contrast").
// Update the screenshots on purpose with `pnpm test:visual:update`.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { indexPath } from "./generate-specs.mjs";

export type Framework = "react" | "vue";

/** Where playwright.config.ts serves each storybook-static (webServer). */
export const STORYBOOKS: Record<Framework, { port: number; base: string }> = {
  react: { port: 6106, base: "/mild-ui/react/" },
  vue: { port: 6107, base: "/mild-ui/vue/" },
};

const THEMES = (process.env.VISUAL_THEMES ?? "light,dark,high-contrast")
  .split(",")
  .map((theme) => theme.trim())
  .filter(Boolean);

interface IndexEntry {
  type: "story" | "docs";
  id: string;
  name: string;
  title: string;
  importPath: string;
}

function storiesOf(framework: Framework, importPath: string): IndexEntry[] {
  const { entries } = JSON.parse(readFileSync(indexPath(framework), "utf8")) as {
    entries: Record<string, IndexEntry>;
  };
  return Object.values(entries).filter(
    (entry) => entry.type === "story" && entry.importPath === importPath,
  );
}

const require = createRequire(import.meta.url);
const fontFile = (pkg: string, file: string) =>
  readFileSync(join(dirname(require.resolve(`${pkg}/package.json`)), "files", file)).toString(
    "base64",
  );

/** The two font families of the core stacks, from npm, so every machine renders the same glyphs. */
const FONT_CSS = `
@font-face {
  font-family: "Inter";
  font-style: normal;
  font-weight: 100 900;
  src: url(data:font/woff2;base64,${fontFile("@fontsource-variable/inter", "inter-latin-wght-normal.woff2")}) format("woff2");
}
@font-face {
  font-family: "JetBrains Mono";
  font-style: normal;
  font-weight: 100 800;
  src: url(data:font/woff2;base64,${fontFile("@fontsource-variable/jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2")}) format("woff2");
}
/* Text outside the components (story wrappers) would otherwise use the machine's fonts. */
html, body { font-family: "Inter", sans-serif; }
:where(code, kbd, pre, samp) { font-family: "JetBrains Mono", monospace; }
`;

const isLocal = (url: URL) => url.hostname === "127.0.0.1" || url.hostname === "localhost";

async function openStory(page: Page, framework: Framework, id: string, theme: string) {
  // Other hosts (placeholder images) are not reachable everywhere: block them everywhere.
  await page.route(
    (url) => !isLocal(url) && url.protocol !== "data:",
    (route) => route.abort(),
  );
  const { port, base } = STORYBOOKS[framework];
  const url = `http://127.0.0.1:${port}${base}iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme}`;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() =>
    ["sb-show-main", "sb-show-errordisplay", "sb-show-nopreview"].some((name) =>
      document.body.classList.contains(name),
    ),
  );
  const error = await page.evaluate(() =>
    document.body.classList.contains("sb-show-errordisplay")
      ? (document.querySelector("#error-message")?.textContent ?? "story failed to render")
      : null,
  );
  expect(error, `${id} renders without an error`).toBeNull();

  await page.addStyleTag({ content: FONT_CSS });
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 16px "Inter"'),
      document.fonts.load('400 16px "JetBrains Mono"'),
    ]);
    await document.fonts.ready;
    // Settle images (loaded or failed) before the screenshot.
    await Promise.all(
      [...document.images].map((image) =>
        image.complete
          ? null
          : new Promise((done) => {
              image.addEventListener("load", done, { once: true });
              image.addEventListener("error", done, { once: true });
            }),
      ),
    );
  });
}

/** One test per story of `importPath` and theme, each comparing a full-page screenshot. */
export function storyFileSuite(framework: Framework, importPath: string): void {
  const stories = storiesOf(framework, importPath);
  test.describe(`${framework} ${importPath}`, () => {
    for (const story of stories) {
      for (const theme of THEMES) {
        test(`${story.title} / ${story.name} [${theme}]`, async ({ page }) => {
          await openStory(page, framework, story.id, theme);
          await expect(page).toHaveScreenshot(`${story.id}--${theme}.png`, { fullPage: true });
        });
      }
    }
  });
}
