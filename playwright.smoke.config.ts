// Hydration smoke tests for templates/next-app-router and templates/nuxt: pnpm test:smoke
// `pnpm test:smoke:prepare` (run by test:smoke) builds both templates against the local packages.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";
import { baseConfig, desktopChrome } from "./playwright.shared";

const workDir = process.env.E2E_WORK_DIR ?? join(tmpdir(), "mild-ui-e2e");
const NEXT_PORT = 3100;
const NUXT_PORT = 3101;

export default defineConfig({
  ...baseConfig,
  testDir: "./e2e/smoke",
  testMatch: "*.spec.ts",
  projects: [{ name: "smoke", use: { ...desktopChrome } }],
  webServer: [
    {
      command: `pnpm exec next start -p ${NEXT_PORT}`,
      cwd: join(workDir, "next-app-router"),
      url: `http://localhost:${NEXT_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: "node .output/server/index.mjs",
      cwd: join(workDir, "nuxt"),
      env: { PORT: String(NUXT_PORT), NITRO_PORT: String(NUXT_PORT) },
      url: `http://localhost:${NUXT_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
