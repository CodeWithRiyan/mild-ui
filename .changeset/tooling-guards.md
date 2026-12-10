---
"@mild-ui/tokens": patch
"@mild-ui/react": patch
---

Internal tooling, plus three small fixes it turned up.

- Tooling (no change to the published APIs): `pnpm test` compares the public API of `@mild-ui/react` and `@mild-ui/vue` (runtime exports of `src/index.ts` and type-only exports of the built `dist/index.d.*`) with a committed snapshot; `pnpm check:packages` fails when a component folder has no `<Name>.test.*` or no shared `<name>.cases.ts`, or when a runtime dependency is a version range; `pnpm test:coverage` gates coverage at 90% lines and 85% branches.
- `@mild-ui/tokens`: `semantics/dark.json` is emitted too, as a `[data-theme="dark"]` block in `tokens.css` and `"dark:<name>"` entries in `tokens.json`.
- `@mild-ui/react`: `clsx` is pinned to `2.1.1`. `Button` implements its typed `asChild` prop: the single child element (a link) becomes the button instead of being nested inside a `<button>` with an unknown `asChild` attribute.
