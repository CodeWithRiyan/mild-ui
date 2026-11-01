---
"@mild-ui/primitives": minor
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
---

Adds the data core to React and Vue: `Pagination` (numbered pages with ellipses, or cursor mode with previous and next only), `VirtualList` for long lists, and the `useDataTable` hook (React) and composable (Vue), which hold the sorting, selection, column widths and sort announcement of a table so you can build your own view on them. `DataTable` (beta) is now built on that hook and gains column resizing (an APG window splitter per header: drag, or Arrow, Home and End), `virtualized` rows (10,000 rows render in a few milliseconds), a polite live region that announces sort changes, and an error state with an optional retry button. Existing `DataTable` props and behaviour are unchanged. Behaviour lives in three new headless primitives, `@mild-ui/primitives/data-table`, `/virtual-list` and `/pagination`. Styles ship in `@mild-ui/core` on semantic and tone tokens. Benchmarks for 10,000 rows join the baseline, and `pnpm bench` now covers the React and Vue packages too.
