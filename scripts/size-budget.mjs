#!/usr/bin/env node
// scripts/size-budget.mjs
//
// Per-component size budget for @mild-ui/react and @mild-ui/vue (and their stylesheets), plus the
// total of @mild-ui/primitives.
//
// For every public component it bundles `import { X } from "@mild-ui/<package>"` from the
// *built* package with esbuild (tree-shaken, minified, the framework external, the primitives
// inlined like a consumer's bundler would), gzips the result and compares it with the budget in
// size-budget.json (React) or size-budget.vue.json (Vue). The full bundle and the compiled CSS
// have budgets too. A component's budget covers its JS plus its own CSS slice (scripts/size-css.mjs
// explains how the slice is found), so a style-heavy component cannot hide behind a tiny script.
// @mild-ui/primitives has one budget per module and a hard 15 kB min+gzip cap for the R1-R2 modules
// together; `--update` never raises that cap.
//
//   pnpm size                    # React: check (exit 1 when a budget is exceeded)
//   pnpm size --update           # React: rewrite the budgets from the current sizes (+15% headroom)
//   pnpm size:vue                # Vue: check
//   pnpm size:vue --update       # Vue: rewrite the budgets
//   pnpm size:primitives         # primitives: check (included in `pnpm size` runs in CI)
//   node scripts/size-budget.mjs --package vue --compare   # Vue next to the React budgets
//   node scripts/size-budget.mjs --package map-react        # @mild-ui/map: also map-vue
//   node scripts/size-budget.mjs --package chart-react      # @mild-ui/chart: also chart-vue
//
// Run after `pnpm --filter "./packages/*" build`.
import { build } from "esbuild";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { createCssSlicer } from "./size-css.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const update = args.includes("--update");
const compare = args.includes("--compare");
const packageArg = args[args.indexOf("--package") + 1];
const target = args.includes("--package") ? packageArg : "react";
const HEADROOM = 1.15;
/** Hard ceiling for the R1-R2 primitives bundled together (min+gzip), in bytes. */
const PRIMITIVES_CAP = 15 * 1024;
// R1B-AC04 caps the foundation set. R3 adds opt-in modules that are tree-shaken per entry, so they
// carry per-module budgets instead of consuming this cap.
const CAPPED_PRIMITIVES = [
  "accordion",
  "checkbox",
  "dialog",
  "field",
  "listbox",
  "portal",
  "radio-group",
  "switch",
  "tabs",
  "toast",
  "toggle-group",
  "tooltip",
];

/** What differs between the two packages: entry, stylesheet, externals, budget file. */
const TARGETS = {
  react: {
    name: "@mild-ui/react",
    dir: join(root, "packages", "react"),
    entry: join(root, "packages", "react", "dist", "index.mjs"),
    css: join(root, "packages", "react", "dist", "mild-ui-react.css"),
    external: ["react", "react-dom", "react/jsx-runtime", "react-dom/client", "react-dom/server"],
    budgetFile: join(root, "size-budget.json"),
    componentsDir: join(root, "packages", "react", "src", "components"),
  },
  vue: {
    name: "@mild-ui/vue",
    dir: join(root, "packages", "vue"),
    entry: join(root, "packages", "vue", "dist", "index.js"),
    // The Vue package ships no stylesheet of its own; consumers import the core one.
    css: join(root, "packages", "core", "dist", "mild-ui.css"),
    external: ["vue", "vue/server-renderer"],
    budgetFile: join(root, "size-budget.vue.json"),
    componentsDir: join(root, "packages", "vue", "src", "components"),
  },
  // @mild-ui/map ships one entry per framework, each measured like a component package. Its
  // stylesheet is the core `mild-map-view` partial, sliced in per component; MapLibre is external.
  "map-react": {
    name: "@mild-ui/map/react",
    dir: join(root, "packages", "map"),
    entry: join(root, "packages", "map", "dist", "react", "index.js"),
    css: null,
    external: ["react", "react-dom", "react/jsx-runtime", "maplibre-gl"],
    budgetFile: join(root, "size-budget.map-react.json"),
    componentsDir: join(root, "packages", "map", "src", "react"),
    sourceFile: /\.(tsx?|vue)$/,
  },
  "map-vue": {
    name: "@mild-ui/map/vue",
    dir: join(root, "packages", "map"),
    entry: join(root, "packages", "map", "dist", "vue", "index.js"),
    css: null,
    external: ["vue", "maplibre-gl"],
    budgetFile: join(root, "size-budget.map-vue.json"),
    componentsDir: join(root, "packages", "map", "src", "vue"),
    sourceFile: /\.(tsx?|vue)$/,
  },
  // @mild-ui/chart: same shape as map. It has no runtime dependency at all, so only the framework
  // is external; the `mild-chart` stylesheet is the core partial, sliced in per component.
  "chart-react": {
    name: "@mild-ui/chart/react",
    dir: join(root, "packages", "chart"),
    entry: join(root, "packages", "chart", "dist", "react", "index.js"),
    css: null,
    external: ["react", "react-dom", "react/jsx-runtime"],
    budgetFile: join(root, "size-budget.chart-react.json"),
    componentsDir: join(root, "packages", "chart", "src", "react"),
    sourceFile: /\.(tsx?|vue)$/,
  },
  "chart-vue": {
    name: "@mild-ui/chart/vue",
    dir: join(root, "packages", "chart"),
    entry: join(root, "packages", "chart", "dist", "vue", "index.js"),
    css: null,
    external: ["vue"],
    budgetFile: join(root, "size-budget.chart-vue.json"),
    componentsDir: join(root, "packages", "chart", "src", "vue"),
    sourceFile: /\.(tsx?|vue)$/,
  },
  primitives: {
    name: "@mild-ui/primitives",
    dir: join(root, "packages", "primitives"),
    distDir: join(root, "packages", "primitives", "dist"),
    entry: join(root, "packages", "primitives", "dist", "checkbox.js"),
    css: null,
    external: [],
    budgetFile: join(root, "size-budget.primitives.json"),
    fullCap: PRIMITIVES_CAP,
  },
};

const config = TARGETS[target];
if (!config) {
  console.error(
    `size-budget: unknown --package "${target}" (expected react, vue, map-react, map-vue, chart-react, chart-vue or primitives).`,
  );
  process.exit(1);
}

if (!existsSync(config.entry) || (config.css && !existsSync(config.css))) {
  console.error('size-budget: build the packages first (pnpm --filter "./packages/*" build).');
  process.exit(1);
}

const isPrimitives = target === "primitives";
// Budgets may not exist yet for a brand-new target: `--update` creates the file.
const budgets = existsSync(config.budgetFile)
  ? JSON.parse(readFileSync(config.budgetFile, "utf8"))
  : { components: {}, full: config.fullCap ?? 0 };
const kb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;
const roundUp = (bytes, step) => Math.ceil((bytes * HEADROOM) / step) * step;

/** Primitives are one module per file; the "units" are those module names. */
const primitiveModules = isPrimitives
  ? readdirSync(config.distDir)
      .filter((file) => file.endsWith(".js"))
      .map((file) => file.slice(0, -".js".length))
      .sort()
  : [];

/** Gzipped size of a tree-shaken bundle that imports only `names` from the package. */
async function bundleSize(names) {
  const code = isPrimitives
    ? names
        .map(
          (name, i) =>
            `export * as m${i} from ${JSON.stringify(join(config.distDir, `${name}.js`))};`,
        )
        .join("\n")
    : `export { ${names.join(", ")} } from ${JSON.stringify(config.entry)};`;
  const result = await build({
    stdin: { contents: code, resolveDir: config.dir, loader: "js" },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: "esm",
    platform: "browser",
    target: "es2020",
    external: config.external,
    write: false,
    logLevel: "silent",
  });
  const output = result.outputFiles[0].contents;
  return { raw: output.byteLength, gzip: gzipSync(output).byteLength };
}

const library = isPrimitives ? null : await import(config.entry);
const exported = isPrimitives
  ? primitiveModules
  : Object.keys(library).filter((name) => /^[A-Z]/.test(name) && typeof library[name] !== "string");
const hasUnit = (name) => (isPrimitives ? primitiveModules.includes(name) : name in library);
const componentNames = Object.keys(budgets.components).sort();
// Every component must have a budget, and every budget must name a real export.
const missingBudget = exported.filter((name) => !(name in budgets.components));
const missingExport = componentNames.filter((name) => !hasUnit(name));

// `--compare` shows the other package's budget for the same export next to ours.
const otherTarget = target === "react" ? TARGETS.vue : TARGETS.react;
const otherBudgets =
  compare && !isPrimitives && existsSync(otherTarget.budgetFile)
    ? JSON.parse(readFileSync(otherTarget.budgetFile, "utf8"))
    : null;

const cssFor = config.componentsDir
  ? createCssSlicer({
      root,
      componentsDir: config.componentsDir,
      sourceFile: config.sourceFile,
    })
  : () => 0;
/** JS plus the component's own CSS slice, both gzipped. */
async function measure(name) {
  const size = await bundleSize([name]);
  const css = cssFor(name);
  return { raw: size.raw, gzip: size.gzip + css, css };
}

const results = [];
let failures = 0;
for (const name of componentNames) {
  if (!hasUnit(name)) continue;
  const size = await measure(name);
  const budget = budgets.components[name];
  const over = size.gzip > budget;
  if (over) failures++;
  if (update) budgets.components[name] = roundUp(size.gzip, 50);
  results.push({ name, ...size, budget, over, other: otherBudgets?.components[name] });
}
const full = await bundleSize(
  isPrimitives ? exported.filter((name) => CAPPED_PRIMITIVES.includes(name)) : exported,
);
const fullBudget = config.fullCap ?? budgets.full;
const cssSize = config.css
  ? (() => {
      const bytes = readFileSync(config.css);
      return { raw: bytes.byteLength, gzip: gzipSync(bytes).byteLength };
    })()
  : null;

const otherLabel = otherBudgets ? `${otherTarget.name.replace("@mild-ui/", "")} budget` : null;
const extra = (value) => (otherBudgets ? [value] : []);
const rows = results.map((r) => [
  r.over ? "✖" : "✔",
  r.name,
  kb(r.raw),
  `${kb(r.gzip)}${r.css ? ` (css ${kb(r.css)})` : ""}`,
  kb(r.budget),
  ...extra(r.other === undefined ? "-" : kb(r.other)),
]);
rows.push([
  full.gzip > fullBudget ? "✖" : "✔",
  "(everything)",
  kb(full.raw),
  kb(full.gzip),
  kb(fullBudget),
  ...extra(kb(otherBudgets?.full ?? 0)),
]);
if (full.gzip > fullBudget) failures++;
if (cssSize) {
  rows.push([
    cssSize.gzip > budgets.css ? "✖" : "✔",
    "(css)",
    kb(cssSize.raw),
    kb(cssSize.gzip),
    kb(budgets.css),
    ...extra(kb(otherBudgets?.css ?? 0)),
  ]);
  if (cssSize.gzip > budgets.css) failures++;
}
if (update && !config.fullCap) budgets.full = roundUp(full.gzip, 1024);
if (update && cssSize) budgets.css = roundUp(cssSize.gzip, 1024);
if (update && config.fullCap && full.gzip > config.fullCap) {
  console.error(
    `✖ ${config.name} is ${kb(full.gzip)}, over its hard cap of ${kb(config.fullCap)}.`,
  );
  process.exit(1);
}

const widths = [1, 24, 12, 24, 14, 14];
const line = (cells) => cells.map((cell, i) => String(cell).padEnd(widths[i])).join("  ");
console.log(`${config.name}\n`);
console.log(
  line(["", "export", "minified", "gzip", "budget (gzip)", ...(otherLabel ? [otherLabel] : [])]),
);
for (const row of rows) console.log(line(row));

for (const name of missingBudget) {
  failures++;
  console.error(`✖ ${name} is exported but has no budget in ${config.budgetFile}`);
}
for (const name of missingExport) {
  failures++;
  console.error(`✖ ${config.budgetFile} names ${name}, which ${config.name} does not export`);
}

if (update) {
  for (const name of missingBudget)
    budgets.components[name] = roundUp((await measure(name)).gzip, 50);
  for (const name of missingExport) delete budgets.components[name];
  budgets.components = Object.fromEntries(Object.entries(budgets.components).sort());
  if (config.fullCap) budgets.full = config.fullCap;
  writeFileSync(config.budgetFile, `${JSON.stringify(budgets, null, 2)}\n`);
  console.log(`\nsize-budget: budgets written to ${config.budgetFile} (${HEADROOM}x headroom).`);
  process.exit(0);
}

if (failures > 0) {
  const flag = target === "react" ? "" : `:${target.replace(/-(react|vue)$/, "")}`;
  console.error(
    `\nsize-budget: ${failures} problem(s). Shrink the code, or raise the budget on purpose with pnpm size:update${flag}.`,
  );
  process.exit(1);
}
console.log(
  `\nsize-budget: ${results.length} ${isPrimitives ? "modules" : "components"}${cssSize ? ", the full bundle and the CSS are" : " and the total are"} within budget.`,
);
