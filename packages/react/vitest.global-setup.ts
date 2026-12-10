// packages/react/vitest.global-setup.ts
//
// Some tests read build output rather than sources:
//   - theme-contrast.test.ts reads @mild-ui/tokens/tokens.json,
//   - public-api.test.ts reads the type exports of dist/index.d.mts.
// Tests run before any build (CI runs `pnpm test` before `pnpm build`, the React matrix never
// builds), so build those packages here when their output is missing or older than their
// sources. When everything is current this does nothing. @mild-ui/primitives comes first: the
// declaration rollup of this package imports its types.
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { ensureBuilt } from "../../scripts/ensure-built.mjs";

export default function buildWhatTheTestsRead(): void {
  const require = createRequire(import.meta.url);
  const packageDir = (name: string) => dirname(require.resolve(`${name}/package.json`));

  ensureBuilt(packageDir("@mild-ui/tokens"));
  const primitives = packageDir("@mild-ui/primitives");
  ensureBuilt(primitives);
  ensureBuilt(resolve(__dirname), { extraSources: [resolve(primitives, "src")] });
}
