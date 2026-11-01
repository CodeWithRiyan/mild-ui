#!/usr/bin/env node
// scripts/check-bench.mjs
//
// Benchmark regression warning. Compares a `vitest bench --outputJson` report with the committed
// baseline and warns (GitHub annotation, exit 0) when a benchmark's mean got more than 10% slower.
// Shared CI runners are noisy, so this warns instead of failing.
//
//   node scripts/check-bench.mjs <results.json[,more.json]> [baseline.json] [--update]
//
// Several packages can each write a report: pass them comma-separated, they are merged.
//
// `--update` rewrites the baseline from the results; commit it after an intentional change.
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REGRESSION_THRESHOLD = 0.1;
const DEFAULT_BASELINE = join(dirname(fileURLToPath(import.meta.url)), "..", "bench-baseline.json");

/** { "<file> > <group> > <name>": mean in ms } for every benchmark in a vitest report. */
export function flattenBenchResults(report) {
  const entries = report.files.flatMap((file) =>
    file.groups.flatMap((group) =>
      group.benchmarks.map((bench) => [`${group.fullName} > ${bench.name}`, bench.mean]),
    ),
  );
  return Object.fromEntries(entries);
}

/** Benchmarks whose mean exceeds the baseline by more than `threshold` (0.1 = 10%). */
export function findRegressions(current, baseline, threshold = REGRESSION_THRESHOLD) {
  return Object.entries(current)
    .filter(([name]) => name in baseline)
    .map(([name, mean]) => ({
      name,
      baseline: baseline[name],
      current: mean,
      ratio: Number((mean / baseline[name]).toFixed(2)),
    }))
    .filter((entry) => entry.current / entry.baseline > 1 + threshold);
}

function main(args) {
  const update = args.includes("--update");
  const [resultsPath, baselinePath = DEFAULT_BASELINE] = args.filter(
    (arg) => !arg.startsWith("--"),
  );
  if (!resultsPath) {
    console.error("usage: check-bench.mjs <results.json> [baseline.json] [--update]");
    process.exit(2);
  }
  const current = Object.assign(
    {},
    ...resultsPath
      .split(",")
      .map((path) => flattenBenchResults(JSON.parse(readFileSync(path, "utf8")))),
  );
  if (update) {
    writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`);
    console.log(`check-bench: baseline written to ${baselinePath}.`);
    return;
  }
  const regressions = findRegressions(current, JSON.parse(readFileSync(baselinePath, "utf8")));
  for (const { name, baseline, current: mean, ratio } of regressions) {
    console.log(
      `::warning::benchmark "${name}" is ${ratio}x slower than the baseline (${baseline.toFixed(2)} ms -> ${mean.toFixed(2)} ms)`,
    );
  }
  if (regressions.length === 0) {
    console.log("check-bench: every benchmark is within 10% of the baseline.");
  }
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
)
  main(process.argv.slice(2));
