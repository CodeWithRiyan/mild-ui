#!/usr/bin/env bash
# ci.sh — the "e2e" job of .github/workflows/ci.yml, runnable on any machine with Node 22 and
# pnpm: visual regression of both Storybooks and the Next.js / Nuxt template hydration checks.
#
#   ./ci.sh                      # all of it
#   ./ci.sh --update-snapshots   # extra arguments go to `playwright test`
#
# GitHub runs it inside mcr.microsoft.com/playwright:v1.64.1-noble, which has Chromium already;
# elsewhere Chromium is installed once (`playwright install chromium`) unless it is present.
set -euo pipefail
cd "$(dirname "$0")"

export CI="${CI:-true}"

pnpm install --frozen-lockfile
# The Storybooks import the built core stylesheet; the templates install packed packages.
pnpm --filter "./packages/*" build
pnpm storybook:build:all

if ! node -e 'const { chromium } = require("@playwright/test"); process.exit(require("fs").existsSync(chromium.executablePath()) ? 0 : 1)'; then
  pnpm exec playwright install chromium
fi

pnpm exec playwright test "$@"
