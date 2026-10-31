// Builds templates/next-app-router and templates/nuxt against the LOCAL packages.
// The templates are not workspace members and depend on published versions, so each one is
// copied to a scratch folder, its @mild-ui/* dependencies are pointed at freshly packed tarballs
// (the exact files npm would publish), then installed and built there.
// Run `pnpm --filter "./packages/*" build` first.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const WORK_DIR = process.env.E2E_WORK_DIR ?? join(tmpdir(), "mild-ui-e2e");
const PACKAGES = ["core", "primitives", "react", "vue"];
const SKIPPED_ENTRIES = new Set(["node_modules", ".next", ".nuxt", ".output", ".data"]);
// Vue only reports hydration mismatches in development builds unless this flag is on.
const NUXT_SMOKE_PATCH = "vite: { define: { __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: true } },";

function run(command, args, cwd) {
  execFileSync(command, args, { cwd, stdio: "inherit", env: { ...process.env, CI: "1" } });
}

function packLocalPackages() {
  const tarballDir = join(WORK_DIR, "tarballs");
  mkdirSync(tarballDir, { recursive: true });
  for (const name of PACKAGES) {
    run("pnpm", ["pack", "--pack-destination", tarballDir], join(ROOT, "packages", name));
  }
  const tarballs = {};
  for (const file of readdirSync(tarballDir)) {
    const match = /^mild-ui-([a-z]+)-\d/.exec(file);
    if (match) tarballs[`@mild-ui/${match[1]}`] = `file:${join(tarballDir, file)}`;
  }
  return tarballs;
}

function pointAtTarballs(manifestPath, tarballs) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  for (const name of Object.keys(manifest.dependencies)) {
    if (tarballs[name]) manifest.dependencies[name] = tarballs[name];
  }
  manifest.pnpm = { overrides: tarballs };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

function patchNuxtConfig(configPath) {
  const source = readFileSync(configPath, "utf8");
  const marker = "export default defineNuxtConfig({";
  if (!source.includes(marker)) throw new Error(`Unexpected nuxt.config.ts shape: ${configPath}`);
  writeFileSync(configPath, source.replace(marker, `${marker}\n  ${NUXT_SMOKE_PATCH}`));
}

function buildTemplate(name, tarballs) {
  const target = join(WORK_DIR, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(ROOT, "templates", name), target, {
    recursive: true,
    filter: (source) => !SKIPPED_ENTRIES.has(source.split("/").pop() ?? ""),
  });
  pointAtTarballs(join(target, "package.json"), tarballs);
  if (name === "nuxt") patchNuxtConfig(join(target, "nuxt.config.ts"));
  run("pnpm", ["install", "--ignore-workspace", "--no-frozen-lockfile"], target);
  run("pnpm", ["run", "build"], target);
}

rmSync(WORK_DIR, { recursive: true, force: true });
const localTarballs = packLocalPackages();
for (const template of ["next-app-router", "nuxt"]) buildTemplate(template, localTarballs);
console.log(`Templates built in ${WORK_DIR}`);
