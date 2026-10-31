// Visual regression for the playgrounds: pnpm test:visual
// Update baselines on purpose with: pnpm test:visual:update (see CONTRIBUTING.md).
import { defineConfig } from "@playwright/test";
import { baseConfig, COLOR_SCHEMES, desktopChrome, VIEWPORTS } from "./playwright.shared";

export const PLAYGROUND_PORTS = { react: 5180, vue: 5181 } as const;

const projects = VIEWPORTS.flatMap((viewport) =>
  COLOR_SCHEMES.map((colorScheme) => ({
    name: `${viewport.name}-${colorScheme}`,
    use: {
      ...desktopChrome,
      colorScheme,
      viewport: { width: viewport.width, height: viewport.height },
    },
  })),
);

export default defineConfig({
  ...baseConfig,
  testDir: "./e2e/visual",
  snapshotDir: "./e2e/__screenshots__",
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide", maxDiffPixels: 0 },
  },
  projects,
  webServer: [
    {
      command: `pnpm --filter @mild-ui/playground-react exec vite --port ${PLAYGROUND_PORTS.react} --strictPort`,
      url: `http://localhost:${PLAYGROUND_PORTS.react}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `pnpm --filter @mild-ui/playground-vue exec vite --port ${PLAYGROUND_PORTS.vue} --strictPort`,
      url: `http://localhost:${PLAYGROUND_PORTS.vue}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
