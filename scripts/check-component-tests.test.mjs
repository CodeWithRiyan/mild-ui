import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { findUntestedComponents } from "./check-component-tests.mjs";

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
let components;

const addFile = (path) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, "");
};

before(() => {
  components = mkdtempSync(join(tmpdir(), "mild-ui-components-"));
  addFile(join(components, "Tested", "Tested.tsx"));
  addFile(join(components, "Tested", "Tested.test.tsx"));
  addFile(join(components, "Nested", "Nested.vue"));
  addFile(join(components, "Nested", "__tests__", "Nested.test.ts"));
  addFile(join(components, "TypeOnly", "TypeOnly.tsx"));
  addFile(join(components, "TypeOnly", "TypeOnly.test-d.tsx"));
  addFile(join(components, "Bare", "Bare.tsx"));
  addFile(join(components, "icons.tsx"));
});

after(() => rmSync(components, { recursive: true, force: true }));

describe("findUntestedComponents", () => {
  it("lists folders without a test file, ignoring type-only tests and loose files", () => {
    assert.deepEqual(findUntestedComponents(components), ["Bare", "TypeOnly"]);
  });

  it("accepts a test file in a nested folder", () => {
    assert.ok(!findUntestedComponents(components).includes("Nested"));
  });
});

describe("check-component-tests CLI", () => {
  it("passes on the real repository", () => {
    execFileSync("node", [resolve(scriptsDirectory, "check-component-tests.mjs")], {
      stdio: "pipe",
    });
  });

  it("exits 1 and names the component when one has no test", () => {
    const fakeRoot = mkdtempSync(join(tmpdir(), "mild-ui-root-"));
    try {
      mkdirSync(join(fakeRoot, "scripts"));
      const script = join(fakeRoot, "scripts", "check-component-tests.mjs");
      execFileSync("cp", [resolve(scriptsDirectory, "check-component-tests.mjs"), script]);
      for (const framework of ["react", "vue"]) {
        addFile(join(fakeRoot, "packages", framework, "src", "components", "Ok", "Ok.test.ts"));
      }
      addFile(join(fakeRoot, "packages", "vue", "src", "components", "Naked", "Naked.vue"));

      const result = spawnSync("node", [script], { encoding: "utf8" });
      assert.equal(result.status, 1);
      assert.match(result.stderr, /components\/Naked has no test file/);
    } finally {
      rmSync(fakeRoot, { recursive: true, force: true });
    }
  });
});
