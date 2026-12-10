# Contributing to mild-ui

Thanks for helping out! This guide covers local setup, the checks every PR must pass, and how releases work.

## Local setup

Requirements: Node.js 20, 22, or 24 (Corepack ships with Node.js) and Git.

```bash
git clone https://github.com/CodeWithRiyan/mild-ui.git
cd mild-ui
corepack enable
pnpm install
pnpm build
```

`corepack enable` makes the `pnpm` version pinned in `package.json` (`packageManager`) available. `pnpm install` also installs the Git hooks.

## Repository layout

| Path                  | Contents                                                                           |
| --------------------- | ---------------------------------------------------------------------------------- |
| `packages/core`       | SCSS design system, compiled CSS, and tokens                                       |
| `templates`           | Framework templates (Next.js App Router, Nuxt) that consume the published packages |
| `packages/react`      | `@mild-ui/react` components                                                        |
| `packages/vue`        | `@mild-ui/vue` components                                                          |
| `packages/tokens`     | `@mild-ui/tokens`: design tokens as JSON                                           |
| `packages/primitives` | `@mild-ui/primitives`: headless, accessible UI behaviour                           |
| `examples`            | Runnable theming examples (CSS, SCSS, runtime)                                     |
| `storybook/react`     | React Storybook (`pnpm storybook:react`)                                           |
| `storybook/vue`       | Vue Storybook (`pnpm storybook:vue`)                                               |
| `site`                | Landing page deployed at the root of the docs site, next to both Storybooks        |
| `scripts`             | Repository checks used by CI                                                       |

## Checks

CI runs these on Node 20, 22, and 24. Run them locally before opening a PR:

```bash
pnpm format:check   # Prettier (pnpm format to fix)
pnpm lint           # ESLint, and Stylelint for packages/core/src/sass/components
pnpm typecheck      # TypeScript / vue-tsc (packages, playgrounds and both Storybooks)
pnpm check:storybooks  # every component has its own story, in both Storybooks
pnpm test           # Vitest
pnpm test:coverage  # Vitest with coverage thresholds (below)
pnpm build          # packages, examples and Storybooks
```

CI also runs `pnpm verify:readme` (every import shown in a README must exist in the built packages), `pnpm check:packages` (publint, attw, tarball contents, the `"use client"` boundary; every component folder in `packages/{react,vue}/src/components/<Name>/` has a `<Name>.test.*` and `packages/test-cases/src/cases/<name>.cases.ts` exists; every runtime `dependencies` entry in `packages/*/package.json` is an exact version or `workspace:*`), `pnpm size` and `pnpm size:vue` (per-component gzip budgets, see [`WORKFLOWS.md`](./WORKFLOWS.md#size-budget)), and `pnpm audit --prod`.

End-to-end (`./ci.sh`, the `e2e` job of CI; Playwright, `playwright.config.ts`):

- **Visual regression**: a full-page screenshot of every story of both Storybooks in the light, dark and high-contrast themes, compared with `e2e/__screenshots__/`. There is one spec per story file in `e2e/visual/{react,vue}/`, generated from the built Storybook's story list whenever Playwright starts, so a new story (or story file) is covered without writing a spec; its screenshot is missing until you run `pnpm test:visual:update` and commit the images. When you rename, move or remove a story, `node e2e/visual/generate-specs.mjs --prune-screenshots` deletes the screenshots of stories that are no longer in the built index. Rendering is pinned: fixed 1280×800 viewport, animations off, Inter and JetBrains Mono loaded from npm, requests to other hosts blocked. Run `pnpm storybook:build:all` first.
- **Interactions**: `e2e/interactions/*.spec.ts` drive the built Storybooks with a real keyboard and mouse (`pnpm test:interactions`): nested overlays (a dialog, an alert dialog and their tooltips, story Overlay/Dialog/Nested) close one at a time from the top with Escape, focus goes back one step each time, an overlay click closes the topmost dialog only, and tooltips are placed inside the viewport; the WAI-ARIA menu button and menu keyboard patterns on Overlay/Menu, the context menu opening at the pointer, and the popover's focus handling, in both frameworks.
- **Templates**: `e2e/templates/{next,nuxt}.spec.ts` pack the local packages, build and start `templates/next-app-router` and `templates/nuxt` with them, open the home page and fail on any hydration warning (`pnpm test:templates`; needs the npm registry).

The public API is a snapshot: `packages/{react,vue}/src/__snapshots__/public-api.txt` lists every runtime export of `src/index.ts` and every type-only export of the built `dist/index.d.*` (the tests build the package first when `dist/` is stale). Renaming, removing or adding an export fails `pnpm test` until you update the snapshot on purpose: `pnpm --filter @mild-ui/react exec vitest run src/public-api.test.ts --update` (or `@mild-ui/vue`).

Coverage: `pnpm test:coverage` fails when any source file of `@mild-ui/react`, `@mild-ui/vue` or `@mild-ui/primitives` is below 90% lines, branches, functions or statements (per file, so a well-tested component can't hide a thin one), and when `@mild-ui/test-cases` is below 90% lines and branches.

Two suites cover every component of both packages from the shared catalogue, with no exclude list (both are part of `pnpm test`):

- **Accessibility** (`packages/react/src/a11y.test.tsx`, `packages/vue/src/a11y.test.ts`): axe-core runs on every shared case of every component in the light, dark and high-contrast themes and fails on a violation of any impact. The helpers are `packages/{react,vue}/src/test-utils/axe.ts` (same API); a case is rendered through `test-utils/case-renderers`, which must have a renderer for every component with cases.
- **Keyboard** (`packages/react/src/keyboard.test.tsx`, `packages/vue/src/keyboard.test.ts`): every component whose cases render something focusable needs a contract in `packages/test-cases/src/keyboard/<name>.keys.ts`: scenarios of `{ key, from, expect }` steps (the key pressed, where focus starts, then the focused element, element states and callback calls expected). `test-utils/run-keys` plays them with user-event in each framework.

Two contracts every React component must keep, both enforced by `pnpm test`:

- **Server rendering + hydration** (`packages/react/src/ssr.test.tsx`): the component renders with `react-dom/server` and hydrates that HTML without a warning. Read browser state in effects, never during render; mount browser-only UI (portals) behind `useHydrated()`.
- **Size budget** (`size-budget.json`): a new component needs a budget line (`pnpm size:update` after building adds it).

And for every Vue component (`pnpm --filter @mild-ui/vue test:coverage`):

- **Behaviour from the primitives**: interactive behaviour comes from `@mild-ui/primitives` through `useMachine`; the package has no other runtime dependency.
- **Tests**: a `*.test.ts` next to the component running the shared `@mild-ui/test-cases` (through `rendererFor(cases)`); the axe and keyboard suites above pick the component up from the catalogue. Coverage is gated per file at 90% lines, branches, functions and statements, as in React.
- **No `any`** in `src/components` and `src/types` (ESLint and `src/no-any.test.ts`, which also scans the React package).
- **Vue versions**: `pnpm test:vue:matrix` runs the suite (and the `apps/playground-vue` smoke + SSR tests) on the committed Vue version and on `vue@latest`.
- **Size budget** (`size-budget.vue.json`): a new component needs a budget line (`pnpm size:update:vue` after building adds it).
- **Playground**: `apps/playground-vue` renders every component on one page; add the new component there (and to `apps/playground-react` for React) so the smoke and SSR tests cover it.
- **Stories**: its own `Name.stories.ts` in `storybook/vue` and `Name.stories.tsx` in `storybook/react`, with the same `title` ending in `/Name`; `pnpm check:storybooks` fails when a component folder of either package has no story file of its own (showing it inside another component's stories does not count) or when one side is missing. Interactive components link their WAI-ARIA APG pattern and keyboard test file from the story description.

The pre-commit hook formats staged files with Prettier, runs `eslint --fix` on staged `.ts`, `.tsx`, and `.vue` files, and Stylelint on staged component SCSS; a commit with remaining lint errors is rejected.

## Pull requests

1. Branch from `main`. Direct pushes to `main` are blocked.
2. Keep each PR focused on one task. If it implements a roadmap task, put the task ID (for example `T-R1A-04`) and its acceptance criterion in the PR description.
3. If you change a public package, add a changeset:

   ```bash
   pnpm changeset
   ```

   Pick the affected packages and the bump type (`patch` for fixes, `minor` for features or breaking changes while we are below 1.0) and describe the change for the changelog.

4. Fill in the PR template, including the proof that the change works (CI run, screenshots, logs).

## Releases

Releases are automated with [Changesets](https://github.com/changesets/changesets). Merged changesets accumulate in a "Version Packages" PR; merging that PR publishes `@mild-ui/core`, `@mild-ui/react`, and `@mild-ui/vue` with the same version, npm provenance, changelogs, and a GitHub Release.

## Code of Conduct

By participating you agree to follow our [Code of Conduct](./CODE_OF_CONDUCT.md). Security issues go through [SECURITY.md](./SECURITY.md), not public issues.
