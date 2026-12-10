#!/usr/bin/env node
// e2e/serve-static.mjs
//
// A dependency-free static file server for the built Storybooks, started by the Playwright
// webServer entries in playwright.config.ts:
//
//   node e2e/serve-static.mjs <dir> <port> [basePath]
//
// The Storybook builds use a GitHub Pages base path (/mild-ui/react/, /mild-ui/vue/, see
// storybook/*/.storybook/main.ts), so files are served under basePath and at the root alike.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const [dirArg, portArg, basePath = "/"] = process.argv.slice(2);
if (!dirArg || !portArg) {
  console.error("usage: node e2e/serve-static.mjs <dir> <port> [basePath]");
  process.exit(1);
}
const root = resolve(dirArg);
if (!existsSync(join(root, "index.html"))) {
  console.error(
    `serve-static: ${root} has no index.html. Build it first (pnpm storybook:build:all).`,
  );
  process.exit(1);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".map": "application/json; charset=utf-8",
};

createServer((request, response) => {
  let pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  if (basePath !== "/" && pathname.startsWith(basePath))
    pathname = `/${pathname.slice(basePath.length)}`;
  let file = normalize(join(root, pathname));
  if (!file.startsWith(root)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) {
    response.writeHead(404, { "content-type": "text/plain" }).end("not found");
    return;
  }
  response.writeHead(200, {
    "content-type": TYPES[extname(file)] ?? "application/octet-stream",
    "cache-control": "no-store",
  });
  createReadStream(file).pipe(response);
}).listen(Number(portArg), "127.0.0.1", () => {
  console.log(`serve-static: ${root} on http://127.0.0.1:${portArg}${basePath}`);
});
