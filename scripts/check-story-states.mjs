#!/usr/bin/env node
// scripts/check-story-states.mjs
//
// Story audit for the 31 advanced (R3) components: every one needs an Empty, a Loading and an
// Error story in BOTH Storybooks, so a consumer sees how the component behaves without data, while
// data is on its way, and when loading failed.
//
//   node scripts/check-story-states.mjs [repo-root] [--strict]
//
// Without --strict it only reports the gaps (exit 0), so the audit can land before the components
// do. The R3 wrap-up batch switches CI to --strict once the gaps are closed.
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const R3_COMPONENTS = [
  // v1.3 overlay and navigation
  "Popover",
  "HoverCard",
  "Menu",
  "ContextMenu",
  "Drawer",
  "CommandPalette",
  "Combobox",
  "CopyButton",
  // v1.4 input
  "MultiSelect",
  "TagsInput",
  "Slider",
  "RangeSlider",
  "NumberInput",
  "PinInput",
  "ColorPicker",
  "FileUpload",
  "Rating",
  // v1.5 date and time
  "Calendar",
  "DatePicker",
  "DateRangePicker",
  "TimePicker",
  "DateTimePicker",
  // v1.6 data and interaction
  "DataTable",
  "VirtualList",
  "Pagination",
  "Stepper",
  "TreeView",
  "TransferList",
  "Carousel",
  "ResizablePanels",
  "SortableList",
];

const STATES = ["empty", "loading", "error"];
const FRAMEWORKS = ["react", "vue"];
const STORY_EXTENSIONS = [".tsx", ".ts"];
const STATE_EXPORT = /^\s*export\s+(?:const|function)\s+(Empty|Loading|Error)(?:State)?\b/gm;
const COMMENT = /\/\*[\s\S]*?\*\/|\/\/.*$/gm;

/** The set of states ("empty" | "loading" | "error") a stories file exports a story for. */
export function storyStatesIn(source) {
  const code = source.replace(COMMENT, "");
  return new Set([...code.matchAll(STATE_EXPORT)].map((match) => match[1].toLowerCase()));
}

function readStories(repoRoot, framework, component) {
  const base = join(repoRoot, "storybook", framework, "src", "stories", `${component}.stories`);
  const file = STORY_EXTENSIONS.map((extension) => base + extension).find(existsSync);
  return file ? storyStatesIn(readFileSync(file, "utf8")) : new Set();
}

/** Map of component -> { react: missing states, vue: missing states }, only for incomplete ones. */
export function findStoryGaps(repoRoot, components = R3_COMPONENTS) {
  const gaps = new Map();
  for (const component of components) {
    const missing = Object.fromEntries(
      FRAMEWORKS.map((framework) => {
        const present = readStories(repoRoot, framework, component);
        return [framework, STATES.filter((state) => !present.has(state))];
      }),
    );
    if (FRAMEWORKS.some((framework) => missing[framework].length > 0)) gaps.set(component, missing);
  }
  return gaps;
}

function describeGap(component, missing) {
  const parts = FRAMEWORKS.filter((framework) => missing[framework].length > 0).map(
    (framework) => `${framework} lacks ${missing[framework].join(", ")}`,
  );
  return `${component}: ${parts.join("; ")}`;
}

function main(args) {
  const strict = args.includes("--strict");
  const rootArg = args.find((arg) => !arg.startsWith("--"));
  const repoRoot = resolve(rootArg ?? join(dirname(fileURLToPath(import.meta.url)), ".."));
  const gaps = findStoryGaps(repoRoot);
  for (const component of R3_COMPONENTS) {
    const missing = gaps.get(component);
    console.log(missing ? `  ✖ ${describeGap(component, missing)}` : `  ✔ ${component}: complete`);
  }
  const complete = R3_COMPONENTS.length - gaps.size;
  const summary = `${complete}/${R3_COMPONENTS.length} components have empty, loading and error stories`;
  console.log(`\ncheck-story-states: ${summary}.`);
  if (strict && gaps.size > 0) {
    console.error(`check-story-states: ${[...gaps.keys()].join(", ")} are incomplete.`);
    process.exit(1);
  }
}

// Real paths on both sides: a symlinked temp or checkout directory must not skip the check.
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
)
  main(process.argv.slice(2));
