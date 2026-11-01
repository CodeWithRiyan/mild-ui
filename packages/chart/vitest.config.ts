import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // user-event keyboard flows outlast the 5 s default when the machine is busy.
    testTimeout: 20_000,
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // Tests, barrel files and shared type declarations carry no behavior of their own.
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/index.ts",
        "src/test-setup.ts",
        "src/test-utils/**",
        "src/**/*.types.ts",
      ],
      reportsDirectory: "./coverage",
      reporter: ["text", "json-summary"],
      thresholds: {
        // Per file, not package-wide, so one well-tested module can't hide a thin one.
        perFile: true,
        lines: 90,
        branches: 90,
        functions: 90,
        statements: 90,
      },
    },
  },
});
