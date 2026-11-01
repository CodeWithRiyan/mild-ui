---
"@mild-ui/chart": minor
"@mild-ui/core": minor
---

New `@mild-ui/chart` package with `LineChart` and `BarChart` for React (`@mild-ui/chart/react`) and Vue (`@mild-ui/chart/vue`). The charts are drawn as plain SVG: no chart library and no dependency besides the framework, which stays an optional peer. Each chart takes up to four series, colored from the design tokens (and told apart by marker shape and line dash too), breaks the line at missing values, scales to its container down to 360 px in light and dark, and renders its data as a captioned table that screen readers can always reach and a toggle button shows to everyone. Loading, error and empty states are built in. The framework-agnostic scale, geometry and table helpers are exported from the package root. `@mild-ui/core` gains the `mild-chart` stylesheet.
