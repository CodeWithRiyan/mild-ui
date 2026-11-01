#!/usr/bin/env node
// scripts/check-runtime-deps.mjs
//
// Fails when a published package declares a runtime dependency outside the allowlist. Keeping the
// runtime surface to @mild-ui/*, clsx and @floating-ui/dom is a product promise (no hidden
// transitive weight), so adding a dependency must be a deliberate edit of ALLOWED_RUNTIME_DEPS.
// Peer dependencies are limited to the frameworks, plus maplibre-gl for @mild-ui/map alone: the
// map and chart packages keep the frameworks optional so a React app never installs Vue and vice
// versa.
//
//   node scripts/check-runtime-deps.mjs [repo-root]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_RUNTIME_DEPS = ["clsx", "@floating-ui/dom"];
const ALLOWED_SCOPE = "@mild-ui/";
const RUNTIME_FIELDS = ["dependencies", "optionalDependencies"];
const ALLOWED_PEER_DEPS = ["react", "react-dom", "vue"];
const MAP_PACKAGE = "@mild-ui/map";
const CHART_PACKAGE = "@mild-ui/chart";
const OPTIONAL_FRAMEWORK_PACKAGES = [MAP_PACKAGE, CHART_PACKAGE];
const MAP_PEER = "maplibre-gl";

const isAllowed = (name) => name.startsWith(ALLOWED_SCOPE) || ALLOWED_RUNTIME_DEPS.includes(name);

/** Names in `dependencies`/`optionalDependencies` that are not on the allowlist. */
export function findDisallowedRuntimeDeps(manifest) {
  return RUNTIME_FIELDS.flatMap((field) => Object.keys(manifest[field] ?? {})).filter(
    (name) => !isAllowed(name),
  );
}

/** Problems with `peerDependencies`: names off the allowlist, and the map package's optionality. */
export function findPeerProblems(manifest) {
  const peers = Object.keys(manifest.peerDependencies ?? {});
  const isMap = manifest.name === MAP_PACKAGE;
  const optional = (name) => manifest.peerDependenciesMeta?.[name]?.optional === true;
  const problems = [];
  for (const name of peers) {
    if (name === MAP_PEER && !isMap) {
      problems.push(`peer dependency "${name}" is only allowed in ${MAP_PACKAGE}`);
    } else if (!isAllowed(name) && !ALLOWED_PEER_DEPS.includes(name) && name !== MAP_PEER) {
      problems.push(`peer dependency "${name}" is not allowed`);
    }
  }
  if (isMap && (!peers.includes(MAP_PEER) || optional(MAP_PEER))) {
    problems.push(`peer dependency "${MAP_PEER}" must be required in ${MAP_PACKAGE}`);
  }
  if (!OPTIONAL_FRAMEWORK_PACKAGES.includes(manifest.name)) return problems;
  for (const name of peers.filter((peer) => ALLOWED_PEER_DEPS.includes(peer) && !optional(peer))) {
    problems.push(`peer dependency "${name}" must be optional in ${manifest.name}`);
  }
  return problems;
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
    const name = manifest.name ?? file;
    return [
      ...findDisallowedRuntimeDeps(manifest).map(
        (dependency) => `${name}: runtime dependency "${dependency}" is not allowed`,
      ),
      ...findPeerProblems(manifest).map((problem) => `${name}: ${problem}`),
    ];
  });
  for (const problem of problems) console.error(`✖ ${problem}`);
  if (problems.length > 0) {
    console.error(
      `\ncheck-runtime-deps: allowed runtime dependencies are ${ALLOWED_SCOPE}*, ${ALLOWED_RUNTIME_DEPS.join(", ")}; peers are ${ALLOWED_PEER_DEPS.join(", ")} (and ${MAP_PEER} in ${MAP_PACKAGE}).`,
    );
    process.exit(1);
  }
  console.log("check-runtime-deps: every package stays within the runtime dependency allowlist.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), "..")));
}
