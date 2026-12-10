#!/usr/bin/env node
// scripts/check-storybook-parity.mjs
//
// Keeps the two Storybooks complete and in step. It fails when:
//
//   1. a component has no story: every folder in `packages/<framework>/src/components/` needs a
//      `<Name>.stories.ts(x)` (or `<Name>/<Name>.stories.tsx`) in `storybook/<framework>` whose
//      meta `title` ends in `/<Name>`. Showing a component inside another one's stories does not
//      count. There is no exclude list;
//   2. a component exists in one framework only;
//   3. a story exists in one Storybook only, or the two give it different titles.
//
//   pnpm check:storybooks
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FRAMEWORKS = ["react", "vue"];

/** The `title` of the story file's default export (`const meta = { title: ... }`). */
function metaTitle(source) {
  const start = source.search(/\bconst meta\b/);
  const body = start === -1 ? source : source.slice(start);
  return body.match(/^\s*title:\s*["']([^"']+)["']/m)?.[1] ?? null;
}

/**
 * `Name -> { file, title }` for every top-level `Name.stories.ts(x)`; a `Name/` folder counts as
 * `Name` (its title is the one of `Name/Name.stories.tsx`).
 */
function stories(framework) {
  const dir = join(root, "storybook", framework, "src", "stories");
  const result = new Map();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    let name;
    let file;
    if (entry.isDirectory()) {
      name = entry.name;
      file = ["tsx", "ts"]
        .map((ext) => join(dir, name, `${name}.stories.${ext}`))
        .find((candidate) => existsSync(candidate));
    } else {
      name = entry.name.match(/^([A-Za-z]+)\.stories\.tsx?$/)?.[1];
      file = name ? join(dir, entry.name) : undefined;
    }
    if (!name) continue;
    const title = file ? metaTitle(readFileSync(file, "utf8")) : null;
    result.set(name, { file: file?.slice(root.length + 1) ?? `${dir}/${name}/`, title });
  }
  return result;
}

/** Component folders of `packages/<framework>/src/components`. */
function components(framework) {
  const dir = join(root, "packages", framework, "src", "components");
  return new Set(
    readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name),
  );
}

const problems = [];
const storiesOf = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, stories(fw)]));
const componentsOf = Object.fromEntries(FRAMEWORKS.map((fw) => [fw, components(fw)]));

// 1. Every component has its own story.
for (const framework of FRAMEWORKS) {
  for (const name of [...componentsOf[framework]].sort()) {
    const story = storiesOf[framework].get(name);
    if (!story) {
      problems.push(
        `${name}: packages/${framework}/src/components/${name} has no storybook/${framework}/src/stories/${name}.stories.${framework === "react" ? "tsx" : "ts"}`,
      );
    } else if (!story.title) {
      problems.push(`${name}: ${story.file} has no meta title`);
    } else if (story.title.split("/").at(-1) !== name) {
      problems.push(`${name}: ${story.file} is titled "${story.title}", expected ".../${name}"`);
    }
  }
}

// 2. Both frameworks ship the same components.
const [first, second] = FRAMEWORKS;
for (const [a, b] of [
  [first, second],
  [second, first],
]) {
  for (const name of componentsOf[a]) {
    if (!componentsOf[b].has(name)) problems.push(`${name}: a ${a} component with no ${b} twin`);
  }
}

// 3. Both Storybooks have the same stories, under the same titles.
for (const [name, { title }] of storiesOf.react) {
  const vue = storiesOf.vue.get(name);
  if (!vue) problems.push(`${name}: in storybook/react but not in storybook/vue`);
  else if (vue.title !== title)
    problems.push(`${name}: title differs (react "${title}", vue "${vue.title}")`);
}
for (const name of storiesOf.vue.keys()) {
  if (!storiesOf.react.has(name))
    problems.push(`${name}: in storybook/vue but not in storybook/react`);
}

if (problems.length > 0) {
  console.error("check-storybook-parity:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(
  `check-storybook-parity: all ${componentsOf.react.size} components have a story in both Storybooks; ` +
    `${storiesOf.react.size} React and ${storiesOf.vue.size} Vue story files match.`,
);
