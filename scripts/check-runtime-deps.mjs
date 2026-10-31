#!/usr/bin/env node
// scripts/check-runtime-deps.mjs
//
// Fails when a published package declares a runtime dependency outside the allowlist. Keeping the
// runtime surface to @mild-ui/*, clsx and @floating-ui/dom is a product promise (no hidden
// transitive weight), so adding a dependency must be a deliberate edit of ALLOWED_RUNTIME_DEPS.
//
//   node scripts/check-runtime-deps.mjs [repo-root]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_RUNTIME_DEPS = ["clsx", "@floating-ui/dom"];
const ALLOWED_SCOPE = "@mild-ui/";
const RUNTIME_FIELDS = ["dependencies", "optionalDependencies"];

const isAllowed = (name) => name.startsWith(ALLOWED_SCOPE) || ALLOWED_RUNTIME_DEPS.includes(name);

/** Names in `dependencies`/`optionalDependencies` that are not on the allowlist. */
export function findDisallowedRuntimeDeps(manifest) {
  return RUNTIME_FIELDS.flatMap((field) => Object.keys(manifest[field] ?? {})).filter(
    (name) => !isAllowed(name),
  );
}

function listManifests(repoRoot) {
  const packagesDir = join(repoRoot, "packages");
  if (!existsSync(packagesDir)) return [];
  return readdirSync(packagesDir)
    .map((entry) => join(packagesDir, entry, "package.json"))
    .filter((file) => existsSync(file));
}

function main(repoRoot) {
  const problems = listManifests(repoRoot).flatMap((file) => {
    const manifest = JSON.parse(readFileSync(file, "utf8"));
    return findDisallowedRuntimeDeps(manifest).map(
      (dependency) => `${manifest.name ?? file}: runtime dependency "${dependency}" is not allowed`,
    );
  });
  for (const problem of problems) console.error(`✖ ${problem}`);
  if (problems.length > 0) {
    console.error(
      `\ncheck-runtime-deps: allowed runtime dependencies are ${ALLOWED_SCOPE}*, ${ALLOWED_RUNTIME_DEPS.join(", ")}.`,
    );
    process.exit(1);
  }
  console.log("check-runtime-deps: every package stays within the runtime dependency allowlist.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..")));
}
