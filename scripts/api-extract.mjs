#!/usr/bin/env node
// scripts/api-extract.mjs
//
// Public API lock. Runs API Extractor on the built declarations of each package listed below and
// compares the result with the committed report in packages/<name>/etc/<name>.public.api.md.
//
//   pnpm api:check    # fails (exit 1) when a public export or signature differs from the report
//   pnpm api:update   # rewrites the reports after an intentional API change; commit them
//
// The reports use API Extractor's "public" variant: a declaration tagged `@beta` in TSDoc is left
// out of the lock, so a beta component (DataTable, DateRangePicker, SortableList) can still change
// shape between minors. Everything untagged or `@public` is locked and the report may only grow.
//
// Run after `pnpm --filter "./packages/*" build`.
//
// @mild-ui/vue is not locked: its single-file components compile to anonymous `__VLS_*` helper
// types, so the report would not pin component props and would churn on every helper renumbering.
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOCKED_PACKAGES = ["primitives", "react", "map", "chart"];

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const extractor = join(root, "node_modules", ".bin", "api-extractor");
const localFlag = process.argv.includes("--update") ? ["--local"] : [];

const failed = LOCKED_PACKAGES.filter((name) => {
  console.log(`api-extract: ${name}`);
  const result = spawnSync(extractor, ["run", ...localFlag], {
    cwd: join(root, "packages", name),
    stdio: "inherit",
  });
  return result.status !== 0;
});

if (failed.length > 0) {
  console.error(
    `\napi-extract: public API of ${failed.join(", ")} differs from the committed report. ` +
      "If the change is intentional, run pnpm api:update and commit packages/*/etc/*.public.api.md.",
  );
  process.exit(1);
}
console.log("\napi-extract: public API matches the committed reports.");
