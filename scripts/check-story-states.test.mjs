import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { R3_COMPONENTS, findStoryGaps, storyStatesIn } from "./check-story-states.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "check-story-states.mjs");
let sandbox;

const writeStory = (framework, name, body) => {
  const directory = join(sandbox, "storybook", framework, "src", "stories");
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, `${name}.stories.ts`), body);
};

before(() => {
  sandbox = mkdtempSync(join(tmpdir(), "mild-ui-story-states-"));
});

after(() => rmSync(sandbox, { recursive: true, force: true }));

describe("R3_COMPONENTS", () => {
  it("lists the 31 advanced components once each", () => {
    assert.equal(R3_COMPONENTS.length, 31);
    assert.equal(new Set(R3_COMPONENTS).size, 31);
  });
});

describe("storyStatesIn", () => {
  it("finds empty, loading and error stories by export name", () => {
    const source = [
      "export const Default = {};",
      "export const Empty = {};",
      "export const LoadingState = {};",
      "export function Error() {}",
      "export const ErrorBoundaryDemo = {};",
    ].join("\n");
    assert.deepEqual([...storyStatesIn(source)].sort(), ["empty", "error", "loading"]);
  });

  it("ignores look-alike names and commented-out exports", () => {
    const source =
      "// export const Empty = {};\nexport const Emptyish = {};\nexport const Errored = {};";
    assert.deepEqual([...storyStatesIn(source)], []);
  });
});

describe("findStoryGaps", () => {
  it("reports a missing story file and missing states per framework", () => {
    writeStory("react", "Popover", "export const Empty = {};\nexport const Loading = {};");
    writeStory("vue", "Popover", "export const Empty = {};");
    const gaps = findStoryGaps(sandbox, ["Popover", "HoverCard"]);
    assert.deepEqual(gaps.get("Popover"), { react: ["error"], vue: ["loading", "error"] });
    assert.deepEqual(gaps.get("HoverCard"), {
      react: ["empty", "loading", "error"],
      vue: ["empty", "loading", "error"],
    });
  });

  it("omits components whose stories are complete in both frameworks", () => {
    const all = "export const Empty = {};\nexport const Loading = {};\nexport const Error = {};";
    writeStory("react", "Menu", all);
    writeStory("vue", "Menu", all);
    assert.equal(findStoryGaps(sandbox, ["Menu"]).has("Menu"), false);
  });
});

describe("cli", () => {
  const run = (...args) =>
    spawnSync(process.execPath, [script, sandbox, ...args], { encoding: "utf8" });

  it("lists gaps but exits 0 by default", () => {
    const result = run();
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Menu: complete/);
    assert.match(result.stdout, /\/31 components have empty, loading and error stories/);
  });

  it("fails with --strict while gaps remain", () => {
    const result = run("--strict");
    assert.equal(result.status, 1);
    assert.match(result.stderr, /HoverCard/);
  });
});
