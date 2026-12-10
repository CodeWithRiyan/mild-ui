// e2e/templates/template.ts
//
// Builds and starts one of the app templates in templates/ against the local packages, opens
// its home page and fails on any hydration warning in the console.
//
// The templates depend on the published @mild-ui packages, so each run:
//   1. builds the local packages when their dist/ is stale (scripts/ensure-built.mjs),
//   2. packs them (`pnpm pack`, the same tarballs npm would get),
//   3. copies the template to e2e/.work/<name>/app and points every @mild-ui dependency at those
//      tarballs (pnpm overrides), then installs it on its own (`--ignore-workspace`; this needs
//      the npm registry for Next.js / Nuxt),
//   4. runs the template's production `build` and starts the production server.
//
// Production React reports a hydration mismatch as an uncaught "Minified React error #418"
// (#419, #422, #423, #425 are its siblings); production Vue logs "Hydration completed but
// contains mismatches." Both, and every other "hydration" message or uncaught error, fail.
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { ensureBuilt } from "../../scripts/ensure-built.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export interface TemplateOptions {
  /** Folder under templates/. */
  name: string;
  /** Workspace packages (folders under packages/) the template installs. */
  packages: string[];
  port: number;
  /** The production server, started in the template folder with PORT set. */
  start: string[];
}

const HYDRATION =
  /hydrat|Minified React error #(418|419|422|423|425)\b|react\.dev\/errors\/(418|419|422|423|425)\b/i;

const env = {
  ...process.env,
  NEXT_TELEMETRY_DISABLED: "1",
  NUXT_TELEMETRY_DISABLED: "1",
};

function run(command: string, args: string[], cwd: string): void {
  execFileSync(command, args, { cwd, stdio: "inherit", env });
}

async function waitForServer(url: string, server: ChildProcess, timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (server.exitCode !== null) throw new Error(`the server exited with ${server.exitCode}`);
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((done) => setTimeout(done, 500));
  }
  throw new Error(`${url} did not answer within ${timeoutMs / 1000}s`);
}

export function templateSuite({ name, packages, port, start }: TemplateOptions): void {
  const work = join(root, "e2e", ".work", name);
  const app = join(work, "app");
  const packs = join(work, "packs");
  const url = `http://127.0.0.1:${port}/`;
  let server: ChildProcess | undefined;

  test.describe(`templates/${name}`, () => {
    test.describe.configure({ mode: "serial" });

    test.beforeAll(async () => {
      test.setTimeout(20 * 60_000);

      // 1. Current builds of the local packages (primitives first: the others import its types).
      const dir = (pkg: string) => join(root, "packages", pkg);
      const withDeps = [...new Set(["primitives", ...packages])];
      if (withDeps.includes("core")) ensureBuilt(dir("tokens"));
      for (const pkg of withDeps) {
        ensureBuilt(dir(pkg), { extraSources: [join(dir("primitives"), "src")] });
      }

      // 2. Tarballs, as published.
      rmSync(packs, { recursive: true, force: true });
      mkdirSync(packs, { recursive: true });
      for (const pkg of withDeps) run("pnpm", ["pack", "--pack-destination", packs], dir(pkg));
      const overrides: Record<string, string> = {};
      for (const tarball of readdirSync(packs)) {
        // mild-ui-react-1.2.0.tgz -> @mild-ui/react
        const pkg = /^mild-ui-(.+)-\d+\.\d+\.\d+.*\.tgz$/.exec(tarball)?.[1];
        if (pkg) overrides[`@mild-ui/${pkg}`] = `file:${join(packs, tarball)}`;
      }

      // 3. A fresh copy of the template, installed on its own.
      rmSync(app, { recursive: true, force: true });
      cpSync(join(root, "templates", name), app, {
        recursive: true,
        filter: (source) => !/[\\/](node_modules|\.next|\.nuxt|\.output)([\\/]|$)/.test(source),
      });
      const manifestPath = join(app, "package.json");
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      manifest.pnpm = { ...manifest.pnpm, overrides };
      writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
      run("pnpm", ["install", "--ignore-workspace", "--no-frozen-lockfile"], app);

      // 4. Production build, production server.
      run("pnpm", ["run", "build"], app);
      server = spawn(start[0], start.slice(1), {
        cwd: app,
        env: {
          ...env,
          PORT: String(port),
          HOST: "127.0.0.1",
          HOSTNAME: "127.0.0.1",
          NODE_ENV: "production",
        },
        stdio: "inherit",
        detached: true,
      });
      await waitForServer(url, server);
    });

    test.afterAll(() => {
      if (server?.pid && server.exitCode === null) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch {
          server.kill("SIGTERM");
        }
      }
    });

    test("serves the home page and hydrates it without a warning", async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (message) => {
        if (HYDRATION.test(message.text()))
          problems.push(`console.${message.type()}: ${message.text()}`);
      });
      page.on("pageerror", (error) => problems.push(`uncaught: ${error.message}`));
      // Placeholder images on other hosts are not reachable everywhere; they are not the point.
      await page.route(
        (target) => !["127.0.0.1", "localhost"].includes(target.hostname),
        (route) => route.abort(),
      );

      const response = await page.goto(url, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(/mild-ui/);
      // Give the framework time to finish hydrating and report what it found.
      await page.waitForTimeout(1_500);

      expect(problems, "hydration warnings or uncaught errors").toEqual([]);
    });
  });
}
