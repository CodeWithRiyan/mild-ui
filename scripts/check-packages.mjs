// Lints the published shape of every public package: publint, attw, and the tarball contents.
// Also checks, before that:
//   - tests: every component folder in packages/{react,vue}/src/components/<Name>/ has its own
//     <Name>.test.* file, and packages/test-cases/src/cases/<name>.cases.ts has its shared cases;
//   - runtime dependencies: every `dependencies` entry in packages/*/package.json is an exact
//     version (or `workspace:*`, which pnpm publishes as the exact version), not a range.
// Run after building the packages: `pnpm --filter "./packages/*" build && pnpm check:packages`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// attw options per package: core ships CSS only, react is dual ESM/CJS, vue is ESM only.
const packages = {
  core: ["--profile", "node16"],
  react: ["--exclude-entrypoints", "styles", "styles.css"],
  vue: ["--profile", "esm-only"],
};

const requiredEntries = ["package/LICENSE", "package/README.md", "package/package.json"];
const forbiddenEntry = /(\.(test|spec|stories)\.[cm]?[jt]sx?$)|(\/__tests__\/)/;

const run = (command, args, cwd) =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });

let failures = 0;
const fail = (message) => {
  failures++;
  console.error(`  ✖ ${message}`);
};

// ---------------------------------------------------------------------------------------------
// Every component has its own tests and shared cases
// ---------------------------------------------------------------------------------------------

/** `DataTable` -> `data-table`, the file name of its shared cases. */
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

console.log("\ncomponent tests");
const casesDir = join(root, "packages", "test-cases", "src", "cases");
const componentFolders = new Set();
let testedFolders = 0;
for (const framework of ["react", "vue"]) {
  const componentsDir = join(root, "packages", framework, "src", "components");
  for (const entry of readdirSync(componentsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const component = entry.name;
    componentFolders.add(component);
    const files = readdirSync(join(componentsDir, component));
    const ownTest = new RegExp(`^${component}\\.test\\.[cm]?[jt]sx?$`);
    if (files.some((file) => ownTest.test(file))) testedFolders++;
    else fail(`packages/${framework}/src/components/${component}/ has no ${component}.test.* file`);
  }
}
for (const component of [...componentFolders].sort()) {
  const cases = `${kebab(component)}.cases.ts`;
  if (!existsSync(join(casesDir, cases))) {
    fail(`${component} has no shared cases: packages/test-cases/src/cases/${cases} is missing`);
  }
}
if (failures === 0) {
  console.log(
    `  ✔ ${testedFolders} component folders have their own test, ${componentFolders.size} components have shared cases`,
  );
}

// ---------------------------------------------------------------------------------------------
// Runtime dependencies are pinned
// ---------------------------------------------------------------------------------------------

console.log("\nruntime dependencies");
// 1.2.3, 1.2.3-beta.1, 1.2.3+build: an exact version. `workspace:*` (or `workspace:1.2.3`) is
// replaced by the exact version of the workspace package when pnpm publishes; `workspace:^` and
// `workspace:~` would publish a range.
const EXACT = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const isExact = (version) =>
  EXACT.test(version) ||
  version === "workspace:*" ||
  (version.startsWith("workspace:") && EXACT.test(version.slice("workspace:".length)));
let pinned = 0;
let ranges = 0;
for (const entry of readdirSync(join(root, "packages"), { withFileTypes: true })) {
  const manifestPath = join(root, "packages", entry.name, "package.json");
  if (!entry.isDirectory() || !existsSync(manifestPath)) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  for (const [dependency, version] of Object.entries(manifest.dependencies ?? {})) {
    if (isExact(version)) pinned++;
    else {
      ranges++;
      fail(
        `packages/${entry.name}/package.json: dependency ${dependency} is "${version}", a range; pin an exact version`,
      );
    }
  }
}
if (ranges === 0) console.log(`  ✔ ${pinned} runtime dependencies, all exact versions`);

for (const [name, attwArgs] of Object.entries(packages)) {
  const dir = join(root, "packages", name);
  console.log(`\n@mild-ui/${name}`);

  try {
    run("pnpm", ["exec", "publint", "--strict"], dir);
    console.log("  ✔ publint");
  } catch {
    fail("publint reported problems (see above)");
  }

  try {
    run("pnpm", ["exec", "attw", "--pack", ".", "--format", "table-flipped", ...attwArgs], dir);
    console.log("  ✔ attw");
  } catch (error) {
    console.error(error.stdout);
    fail("attw reported problems");
  }

  if (name === "react") {
    // One bundle = one React Server Components boundary; see vite.config.ts.
    for (const entry of ["dist/index.mjs", "dist/index.cjs"]) {
      const head = readFileSync(join(dir, entry), "utf8").slice(0, 64);
      if (head.startsWith('"use client"')) console.log(`  ✔ ${entry} starts with "use client"`);
      else fail(`${entry} must start with "use client" (App Router boundary)`);
    }
  }

  const destination = mkdtempSync(join(tmpdir(), `mild-ui-${name}-`));
  try {
    run("pnpm", ["pack", "--pack-destination", destination], dir);
    const tarball = join(destination, readdirSync(destination)[0]);
    const entries = run("tar", ["-tzf", tarball], dir).split("\n").filter(Boolean);

    console.log(`  tarball contents (${entries.length} files):`);
    for (const entry of entries) console.log(`    ${entry}`);

    for (const required of requiredEntries) {
      if (!entries.includes(required)) fail(`tarball is missing ${required}`);
    }
    if (!entries.some((entry) => entry.startsWith("package/dist/"))) {
      fail("tarball has no dist/ files");
    }
    for (const entry of entries.filter((entry) => forbiddenEntry.test(entry))) {
      fail(`tarball contains a test or story file: ${entry}`);
    }
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}

if (failures > 0) {
  console.error(`\ncheck-packages: ${failures} problem(s) found.`);
  process.exit(1);
}
console.log("\ncheck-packages: all packages passed.");
