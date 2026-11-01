// scripts/size-css.mjs
//
// Per-component CSS slice for the size budget.
//
// Rule: a component's CSS is the compiled SCSS partial(s) behind the `mild-<block>` classes its
// source uses (packages/core/src/sass/components/_<block>.scss). An export such as
// `AlertDialogBody` belongs to the longest component directory that prefixes its name
// (`AlertDialog`), so every part of a compound component shares the family's CSS. The budget of
// a component is its JS (gzip) plus this CSS (gzip).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const SOURCE_FILE = /\.(tsx|vue)$/;
const TEST_FILE = /\.(test|stories)\./;
const CLASS_TOKEN = /mild-([a-z0-9]+(?:-{1,2}[a-z0-9]+)*)/g;

/** The longest directory name that prefixes `exportName`, or null. */
export function componentDirectoryFor(exportName, directories) {
  const matches = directories.filter((directory) => exportName.startsWith(directory));
  if (matches.length === 0) return null;
  return matches.reduce((longest, directory) =>
    directory.length > longest.length ? directory : longest,
  );
}

/** Partial names (`modal`, `input-group`) referenced by `mild-*` classes in `source`. */
export function partialsFromSource(source, partials) {
  const found = new Set();
  for (const [, token] of source.matchAll(CLASS_TOKEN)) {
    const segments = token.split("-").filter(Boolean);
    for (let length = segments.length; length > 0; length--) {
      const candidate = segments.slice(0, length).join("-");
      if (!partials.has(candidate)) continue;
      found.add(candidate);
      break;
    }
  }
  return found;
}

function readComponentSources(directory, sourceFile) {
  return readdirSync(directory)
    .filter((file) => sourceFile.test(file) && !TEST_FILE.test(file))
    .map((file) => readFileSync(join(directory, file), "utf8"))
    .join("\n");
}

/**
 * Builds a function `cssFor(exportName) -> gzip bytes` for one package. Partials are compiled
 * with the sass version of @mild-ui/core, once each.
 */
export function createCssSlicer({ root, componentsDir, sourceFile = SOURCE_FILE }) {
  const coreDir = join(root, "packages", "core");
  const sass = createRequire(join(coreDir, "package.json"))("sass");
  const partialsDir = join(coreDir, "src", "sass", "components");
  const partials = new Set(
    readdirSync(partialsDir)
      .filter((file) => file.startsWith("_") && file.endsWith(".scss"))
      .map((file) => file.slice(1, -".scss".length)),
  );
  const directories = readdirSync(componentsDir).filter((entry) =>
    statSync(join(componentsDir, entry)).isDirectory(),
  );
  const compiled = new Map();
  const compile = (partial) => {
    if (!compiled.has(partial)) {
      const file = join(partialsDir, `_${partial}.scss`);
      compiled.set(partial, sass.compile(file, { style: "compressed" }).css);
    }
    return compiled.get(partial);
  };

  return function cssFor(exportName) {
    const directory = componentDirectoryFor(exportName, directories);
    if (!directory || !existsSync(join(componentsDir, directory))) return 0;
    const source = readComponentSources(join(componentsDir, directory), sourceFile);
    const css = [...partialsFromSource(source, partials)].sort().map(compile).join("");
    return css ? gzipSync(css).byteLength : 0;
  };
}
