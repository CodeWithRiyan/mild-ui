// playwright.config.ts
//
// End-to-end checks, run with `pnpm exec playwright test` after `pnpm storybook:build:all`
// (scripts in ci.sh and .github/workflows/ci.yml, job "e2e"):
//
//   e2e/visual/**      visual regression: a screenshot of every Storybook story (React and Vue),
//                      per theme, against e2e/__screenshots__/. One spec per story file,
//                      generated from the story list when this config loads.
//   e2e/interactions/** keyboard and pointer behaviour in the built Storybooks (nested overlays
//                      closing in order with Escape).
//   e2e/templates/**   builds and starts templates/next-app-router and templates/nuxt against the
//                      local packages, opens the home page and fails on any hydration warning.
//
// Browsers: Chromium (Playwright's build) by default. PLAYWRIGHT_BROWSERS=chromium,chrome,firefox,
// webkit adds the others where they are installed (`pnpm exec playwright install firefox webkit`;
// Chrome through `channel: "chrome"`, or CHROME_PATH for a binary elsewhere). Each browser keeps
// its own screenshots. Internet Explorer has no Playwright (or any maintained) driver.
import { defineConfig, devices, type Project } from "@playwright/test";
import { generateVisualSpecs } from "./e2e/visual/generate-specs.mjs";
import { STORYBOOKS } from "./e2e/visual/storybook";

generateVisualSpecs({ quiet: true });

const ci = Boolean(process.env.CI);
const viewport = { width: 1280, height: 800 };
const browsers = new Set(
  (process.env.PLAYWRIGHT_BROWSERS ?? "chromium").split(",").map((name) => name.trim()),
);

const visual = (name: string, use: Project["use"]): Project => ({
  name,
  testMatch: "visual/**/*.spec.ts",
  use: { ...use, viewport, deviceScaleFactor: 1 },
});

const projects: Project[] = [];
if (browsers.has("chromium")) projects.push(visual("chromium", devices["Desktop Chrome"]));
if (browsers.has("chrome")) {
  projects.push(
    visual("chrome", {
      ...devices["Desktop Chrome"],
      ...(process.env.CHROME_PATH
        ? { launchOptions: { executablePath: process.env.CHROME_PATH } }
        : { channel: "chrome" }),
    }),
  );
}
if (browsers.has("firefox")) projects.push(visual("firefox", devices["Desktop Firefox"]));
if (browsers.has("webkit")) projects.push(visual("webkit", devices["Desktop Safari"]));
// Keyboard and pointer behaviour of the built Storybooks (the overlay stack), in Chromium.
projects.push({
  name: "interactions",
  testMatch: "interactions/**/*.spec.ts",
  use: { ...devices["Desktop Chrome"], viewport },
});
projects.push({
  name: "templates",
  testMatch: "templates/**/*.spec.ts",
  use: { ...devices["Desktop Chrome"], viewport },
});

export default defineConfig({
  testDir: "e2e",
  // No platform suffix: the screenshots are made deterministic instead (see e2e/visual/storybook.ts).
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{testFilePath}/{arg}{ext}",
  outputDir: "e2e/.results",
  fullyParallel: true,
  forbidOnly: ci,
  retries: 0,
  reporter: ci ? [["list"], ["html", { open: "never", outputFolder: "e2e/.report" }]] : [["list"]],
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide", scale: "css" },
  },
  use: {
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-US",
    timezoneId: "UTC",
  },
  projects,
  webServer: (["react", "vue"] as const).map((framework) => ({
    command: `node e2e/serve-static.mjs storybook/${framework}/storybook-static ${STORYBOOKS[framework].port} ${STORYBOOKS[framework].base}`,
    url: `http://127.0.0.1:${STORYBOOKS[framework].port}${STORYBOOKS[framework].base}index.json`,
    reuseExistingServer: !ci,
    timeout: 30_000,
  })),
});
