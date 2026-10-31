#!/usr/bin/env node
// packages/react/codemods/run.mjs
//
//   node node_modules/@mild-ui/react/codemods/run.mjs ./src          # rewrite in place
//   node node_modules/@mild-ui/react/codemods/run.mjs ./src --dry    # only report
//
// Needs `typescript` (any project that builds mild-ui already has it).
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { transformSource } from "./migrate-1.0.mjs";

const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".scss"]);
const SKIPPED_DIRECTORIES = new Set(["node_modules", "dist", ".next", ".git", "coverage"]);

/** @param {string} path @returns {string[]} */
function listFiles(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return SKIPPED_DIRECTORIES.has(entry.name) ? [] : listFiles(join(path, entry.name));
    }
    return EXTENSIONS.has(extname(entry.name)) ? [join(path, entry.name)] : [];
  });
}

function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const targets = args.filter((arg) => !arg.startsWith("--"));
  if (targets.length === 0) {
    console.error("Usage: run.mjs <file-or-directory>... [--dry]");
    process.exit(1);
  }
  let changed = 0;
  for (const file of targets.flatMap(listFiles)) {
    const source = readFileSync(file, "utf8");
    const result = transformSource(source, file);
    for (const note of result.manual) console.warn(`${file}: check by hand: ${note}`);
    if (result.output === source) continue;
    changed += 1;
    console.log(`${file}: ${[...new Set(result.changes)].join(", ")}`);
    if (!dry) writeFileSync(file, result.output);
  }
  console.log(`${dry ? "Would change" : "Changed"} ${changed} file(s).`);
}

main();
