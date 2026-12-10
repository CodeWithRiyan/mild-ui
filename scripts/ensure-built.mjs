// scripts/ensure-built.mjs
//
// Builds a workspace package when its build output is missing or older than its sources.
//
// Some tests read build output: the public API snapshots read dist/index.d.*, the theme
// contrast test reads @mild-ui/tokens/tokens.json. CI runs `pnpm test` before `pnpm build`, and
// a local dist/ can be stale, so the vitest global setups call this first. It does nothing when
// the build is current. A lock directory keeps two test runs (the React and the Vue suites run in
// parallel under `pnpm test`) from building the same package at once.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

/** Test-only files: changing them does not change the build. */
const TEST_ONLY = /(\.test\.|\.test-d\.|\.stories\.|[\\/]test-utils[\\/]|[\\/]test-setup\.)/;

function newestSource(paths) {
  let newest = 0;
  const visit = (path) => {
    if (!existsSync(path) || TEST_ONLY.test(path)) return;
    const stat = statSync(path);
    if (stat.isDirectory()) {
      for (const entry of readdirSync(path)) visit(join(path, entry));
    } else {
      newest = Math.max(newest, stat.mtimeMs);
    }
  };
  for (const path of paths) visit(path);
  return newest;
}

/** The oldest output counts: a build is current only if every output is newer than the sources. */
function oldestOutput(paths) {
  let oldest = Infinity;
  for (const path of paths) {
    if (!existsSync(path)) return 0;
    oldest = Math.min(oldest, statSync(path).mtimeMs);
  }
  return oldest;
}

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function withLock(dir, fn) {
  const lock = join(dir, "node_modules", ".ensure-built.lock");
  const started = Date.now();
  for (;;) {
    try {
      mkdirSync(lock);
      break;
    } catch {
      // Another run holds it; a lock older than 10 minutes is left over from a killed run.
      if (Date.now() - statSync(lock, { throwIfNoEntry: false })?.mtimeMs > 600_000) {
        rmSync(lock, { recursive: true, force: true });
      } else if (Date.now() - started > 900_000) {
        throw new Error(`ensure-built: timed out waiting for ${lock}`);
      }
      sleep(250);
    }
  }
  try {
    return fn();
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

/** Every file under dist/ the package.json `exports` map points at. */
function exportedOutputs(dir) {
  const { exports = {} } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const targets = new Set();
  const collect = (value) => {
    if (typeof value === "string") {
      if (value.startsWith("./dist/") && !value.includes("*")) targets.add(join(dir, value));
    } else if (value && typeof value === "object") {
      Object.values(value).forEach(collect);
    }
  };
  collect(exports);
  return [...targets];
}

// Not package.json: the React/Vue test matrices rewrite it (dependency versions) on every run.
const CONFIG_FILES = [
  "vite.config.ts",
  "tsconfig.json",
  "tsconfig.build.json",
  "style-dictionary.config.mjs",
];

/**
 * Runs `pnpm run build` in `dir` unless every dist/ file its package.json exports is newer than
 * its sources: src/ (test-only files skipped), its build config, and `extraSources`.
 * @param {string} dir
 * @param {{ extraSources?: string[] }} [options]
 */
export function ensureBuilt(dir, { extraSources = [] } = {}) {
  const outputs = exportedOutputs(dir);
  const sources = [
    join(dir, "src"),
    ...CONFIG_FILES.map((file) => join(dir, file)),
    ...extraSources,
  ];
  const isCurrent = () => newestSource(sources) <= oldestOutput(outputs);
  if (isCurrent()) return;
  withLock(dir, () => {
    // The run that held the lock may just have built it.
    if (isCurrent()) return;
    console.log(`ensure-built: building ${dir} (its build output is missing or stale)`);
    // A plain build environment: under vitest NODE_ENV is "test" (and VITEST* is set), which
    // would make Vite emit the development JSX runtime (jsxDEV) into dist/.
    const env = Object.fromEntries(
      Object.entries(process.env).filter(
        ([key]) => key !== "NODE_ENV" && !key.startsWith("VITEST"),
      ),
    );
    execFileSync("pnpm", ["run", "build"], { cwd: dir, stdio: "inherit", env });
  });
}
