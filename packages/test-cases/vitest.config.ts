import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/types.ts"],
      reportsDirectory: "./coverage",
      reporter: ["text", "html", "lcov"],
      // `pnpm test:coverage` fails below these (package-wide).
      thresholds: {
        lines: 90,
        branches: 90,
      },
    },
  },
});
