import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { findDisallowedRuntimeDeps } from "./check-runtime-deps.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "check-runtime-deps.mjs");
let sandbox;

const writeManifest = (name, manifest) => {
  const directory = join(sandbox, "packages", name);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "package.json"), JSON.stringify({ name, ...manifest }));
};

before(() => {
  sandbox = mkdtempSync(join(tmpdir(), "mild-ui-runtime-deps-"));
});

after(() => rmSync(sandbox, { recursive: true, force: true }));

describe("findDisallowedRuntimeDeps", () => {
  it("accepts @mild-ui/*, clsx and @floating-ui/dom", () => {
    const manifest = {
      dependencies: { "@mild-ui/primitives": "workspace:*", clsx: "^2", "@floating-ui/dom": "^1" },
    };
    assert.deepEqual(findDisallowedRuntimeDeps(manifest), []);
  });

  it("flags any other dependency or optional dependency", () => {
    const manifest = {
      dependencies: { clsx: "^2", "tailwind-merge": "^2" },
      optionalDependencies: { lodash: "^4" },
    };
    assert.deepEqual(findDisallowedRuntimeDeps(manifest), ["tailwind-merge", "lodash"]);
  });

  it("ignores peer and dev dependencies", () => {
    const manifest = { peerDependencies: { react: "^18" }, devDependencies: { vitest: "^4" } };
    assert.deepEqual(findDisallowedRuntimeDeps(manifest), []);
  });
});

describe("check-runtime-deps CLI", () => {
  const run = () => spawnSync("node", [script, sandbox], { encoding: "utf8" });

  it("exits 0 when every package is within the allowlist", () => {
    writeManifest("ok", { dependencies: { clsx: "^2" } });
    assert.equal(run().status, 0);
  });

  it("exits 1 and names the offender when a runtime dep is outside the allowlist", () => {
    writeManifest("bad", { dependencies: { "left-pad": "^1" } });
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /bad.*left-pad/s);
  });
});
