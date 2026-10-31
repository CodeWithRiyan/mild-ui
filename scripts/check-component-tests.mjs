// Fails when a component folder in the react or vue package has no test file.
// Type-level tests (*.test-d.tsx) do not count: they never render the component.
import { readdirSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testFile = /\.test\.[cm]?[jt]sx?$/;

const hasTestFile = (directory) =>
  readdirSync(directory, { withFileTypes: true }).some((entry) =>
    entry.isDirectory() ? hasTestFile(join(directory, entry.name)) : testFile.test(entry.name),
  );

/** Component folders (direct children of `componentsDirectory`) that contain no test file. */
export function findUntestedComponents(componentsDirectory) {
  return readdirSync(componentsDirectory)
    .filter((name) => statSync(join(componentsDirectory, name)).isDirectory())
    .filter((name) => !hasTestFile(join(componentsDirectory, name)))
    .sort();
}

function main() {
  let failures = 0;
  for (const framework of ["react", "vue"]) {
    const directory = join(root, "packages", framework, "src", "components");
    const untested = findUntestedComponents(directory);
    for (const name of untested) {
      console.error(`  ✖ @mild-ui/${framework}: components/${name} has no test file`);
    }
    failures += untested.length;
    if (untested.length === 0) console.log(`  ✔ @mild-ui/${framework}: every component has a test`);
  }
  if (failures > 0) {
    console.error(`\ncheck-component-tests: ${failures} component(s) without tests.`);
    process.exit(1);
  }
}

// Real paths on both sides: a symlinked temp or checkout directory must not skip the check.
if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
)
  main();
