import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const config = join(root, ".dependency-cruiser.cjs");
const depcruise = join(root, "node_modules", ".bin", "depcruise");
let sandbox;

const cruise = (source) => {
  const sourceDirectory = join(sandbox, "packages", "primitives", "src");
  mkdirSync(sourceDirectory, { recursive: true });
  writeFileSync(join(sourceDirectory, "probe.ts"), source);
  return spawnSync(depcruise, ["packages/primitives/src", "--config", config], {
    cwd: sandbox,
    encoding: "utf8",
  });
};

before(() => {
  sandbox = mkdtempSync(join(tmpdir(), "mild-ui-depcruise-"));
});

after(() => rmSync(sandbox, { recursive: true, force: true }));

describe("primitives dependency rules", () => {
  it("accepts a framework-free module", () => {
    assert.equal(cruise("export const answer = 42;\n").status, 0);
  });

  for (const framework of ["react", "react-dom/client", "vue"]) {
    it(`rejects importing ${framework}`, () => {
      const result = cruise(`import * as framework from "${framework}";\nexport { framework };\n`);
      assert.notEqual(result.status, 0);
      assert.match(result.stdout, /primitives-no-framework/);
    });
  }
});
