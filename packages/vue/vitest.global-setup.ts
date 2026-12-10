// packages/vue/vitest.global-setup.ts
//
// public-api.test.ts reads the type exports of dist/index.d.ts, a build output. Tests run
// before any build (CI runs `pnpm test` before `pnpm build`, the Vue matrix never builds), so
// build @mild-ui/primitives (whose types the declaration rollup imports) and this package here
// when their output is missing or older than their sources. When both are current this does
// nothing.
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { ensureBuilt } from "../../scripts/ensure-built.mjs";

export default function buildWhatTheTestsRead(): void {
  const require = createRequire(import.meta.url);
  const primitives = dirname(require.resolve("@mild-ui/primitives/package.json"));
  ensureBuilt(primitives);
  ensureBuilt(resolve(__dirname), { extraSources: [resolve(primitives, "src")] });
}
