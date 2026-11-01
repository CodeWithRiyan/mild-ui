import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { findDisallowedRuntimeDeps, findPeerProblems } from "./check-runtime-deps.mjs";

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

describe("findPeerProblems", () => {
  const mapManifest = (overrides = {}) => ({
    name: "@mild-ui/map",
    peerDependencies: { "maplibre-gl": "^5", react: "^18", "react-dom": "^18", vue: "^3" },
    peerDependenciesMeta: {
      react: { optional: true },
      "react-dom": { optional: true },
      vue: { optional: true },
    },
    ...overrides,
  });

  it("accepts the react and vue peers anywhere", () => {
    const manifest = { name: "@mild-ui/react", peerDependencies: { react: "^18", vue: "^3" } };
    assert.deepEqual(findPeerProblems(manifest), []);
  });

  it("accepts the map package: maplibre-gl required, the frameworks optional", () => {
    assert.deepEqual(findPeerProblems(mapManifest()), []);
  });

  it("flags a peer dependency outside the allowlist", () => {
    const manifest = { name: "@mild-ui/react", peerDependencies: { lodash: "^4" } };
    assert.deepEqual(findPeerProblems(manifest), ['peer dependency "lodash" is not allowed']);
  });

  it("keeps maplibre-gl out of every package but map", () => {
    const manifest = { name: "@mild-ui/react", peerDependencies: { "maplibre-gl": "^5" } };
    assert.deepEqual(findPeerProblems(manifest), [
      'peer dependency "maplibre-gl" is only allowed in @mild-ui/map',
    ]);
  });

  it("flags a map package whose framework peers are required", () => {
    const manifest = mapManifest({ peerDependenciesMeta: { react: { optional: true } } });
    assert.deepEqual(findPeerProblems(manifest), [
      'peer dependency "react-dom" must be optional in @mild-ui/map',
      'peer dependency "vue" must be optional in @mild-ui/map',
    ]);
  });

  it("keeps the chart package's framework peers optional", () => {
    const chart = {
      name: "@mild-ui/chart",
      peerDependencies: { react: "^18", "react-dom": "^18", vue: "^3" },
      peerDependenciesMeta: {
        react: { optional: true },
        "react-dom": { optional: true },
        vue: { optional: true },
      },
    };
    assert.deepEqual(findPeerProblems(chart), []);
    assert.deepEqual(findPeerProblems({ ...chart, peerDependenciesMeta: {} }), [
      'peer dependency "react" must be optional in @mild-ui/chart',
      'peer dependency "react-dom" must be optional in @mild-ui/chart',
      'peer dependency "vue" must be optional in @mild-ui/chart',
    ]);
  });

  it("flags a chart package that asks for maplibre-gl", () => {
    const chart = { name: "@mild-ui/chart", peerDependencies: { "maplibre-gl": "^5" } };
    assert.deepEqual(findPeerProblems(chart), [
      'peer dependency "maplibre-gl" is only allowed in @mild-ui/map',
    ]);
  });

  it("flags a map package that makes maplibre-gl optional or drops it", () => {
    const optional = mapManifest({
      peerDependenciesMeta: {
        "maplibre-gl": { optional: true },
        react: { optional: true },
        "react-dom": { optional: true },
        vue: { optional: true },
      },
    });
    assert.deepEqual(findPeerProblems(optional), [
      'peer dependency "maplibre-gl" must be required in @mild-ui/map',
    ]);
    const missing = mapManifest({ peerDependencies: { vue: "^3" } });
    assert.deepEqual(findPeerProblems(missing), [
      'peer dependency "maplibre-gl" must be required in @mild-ui/map',
    ]);
  });
});

describe("check-runtime-deps CLI", () => {
  const run = () => spawnSync("node", [script, sandbox], { encoding: "utf8" });

  it("exits 0 when every package is within the allowlist", () => {
    writeManifest("ok", { dependencies: { clsx: "^2" } });
    assert.equal(run().status, 0);
  });

  it("exits 1 when a package declares a peer dependency outside the allowlist", () => {
    writeManifest("peer-bad", { peerDependencies: { lodash: "^4" } });
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /peer-bad.*lodash/s);
    rmSync(join(sandbox, "packages", "peer-bad"), { recursive: true, force: true });
  });

  it("exits 1 and names the offender when a runtime dep is outside the allowlist", () => {
    writeManifest("bad", { dependencies: { "left-pad": "^1" } });
    const result = run();
    assert.equal(result.status, 1);
    assert.match(result.stderr, /bad.*left-pad/s);
  });
});
