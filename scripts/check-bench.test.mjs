import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { findRegressions, flattenBenchResults } from "./check-bench.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "check-bench.mjs");

const report = (...benchmarks) => ({
  files: [{ groups: [{ fullName: "src/a.bench.ts > group", benchmarks }] }],
});

let sandbox;
before(() => {
  sandbox = mkdtempSync(join(tmpdir(), "mild-ui-bench-"));
});
after(() => rmSync(sandbox, { recursive: true, force: true }));

describe("flattenBenchResults", () => {
  it("keys each benchmark by group and name with its mean in milliseconds", () => {
    const flat = flattenBenchResults(report({ name: "one", mean: 4.5 }, { name: "two", mean: 9 }));
    assert.deepEqual(flat, {
      "src/a.bench.ts > group > one": 4.5,
      "src/a.bench.ts > group > two": 9,
    });
  });
});

describe("findRegressions", () => {
  const baseline = { fast: 100, slow: 200 };

  it("flags a benchmark that is more than the threshold slower", () => {
    const found = findRegressions({ fast: 111, slow: 200 }, baseline, 0.1);
    assert.deepEqual(found, [{ name: "fast", baseline: 100, current: 111, ratio: 1.11 }]);
  });

  it("accepts a change within the threshold and any speed-up", () => {
    assert.deepEqual(findRegressions({ fast: 110, slow: 50 }, baseline, 0.1), []);
  });

  it("ignores benchmarks that have no baseline yet", () => {
    assert.deepEqual(findRegressions({ brandNew: 999 }, baseline, 0.1), []);
  });
});

describe("cli", () => {
  const files = () => ({
    results: join(sandbox, "results.json"),
    baseline: join(sandbox, "baseline.json"),
  });

  it("--update writes the baseline from the results", () => {
    const { results, baseline } = files();
    writeFileSync(results, JSON.stringify(report({ name: "one", mean: 5 })));
    const run = spawnSync(process.execPath, [script, results, baseline, "--update"]);
    assert.equal(run.status, 0);
    assert.deepEqual(JSON.parse(readFileSync(baseline, "utf8")), {
      "src/a.bench.ts > group > one": 5,
    });
  });

  it("warns on a regression with a GitHub annotation but still exits 0", () => {
    const { results, baseline } = files();
    writeFileSync(results, JSON.stringify(report({ name: "one", mean: 7 })));
    const run = spawnSync(process.execPath, [script, results, baseline], { encoding: "utf8" });
    assert.equal(run.status, 0);
    assert.match(run.stdout, /::warning::.*one.*slower/);
  });

  it("reports a clean run", () => {
    const { results, baseline } = files();
    writeFileSync(results, JSON.stringify(report({ name: "one", mean: 5.2 })));
    const run = spawnSync(process.execPath, [script, results, baseline], { encoding: "utf8" });
    assert.match(run.stdout, /within 10% of the baseline/);
  });

  it("merges several comma-separated reports", () => {
    const { baseline } = files();
    const first = join(sandbox, "first.json");
    const second = join(sandbox, "second.json");
    writeFileSync(first, JSON.stringify(report({ name: "one", mean: 5 })));
    writeFileSync(second, JSON.stringify(report({ name: "two", mean: 9 })));
    const run = spawnSync(process.execPath, [script, `${first},${second}`, baseline, "--update"]);
    assert.equal(run.status, 0);
    assert.deepEqual(JSON.parse(readFileSync(baseline, "utf8")), {
      "src/a.bench.ts > group > one": 5,
      "src/a.bench.ts > group > two": 9,
    });
  });
});
