# @mild-ui/chart

Line and bar charts for [mild-ui](https://github.com/CodeWithRiyan/mild-ui), for React and Vue in one package. The charts are plain SVG drawn by this package: there is no chart library underneath and no runtime dependency.

```bash
npm install @mild-ui/chart
```

`react`, `react-dom` and `vue` are optional peer dependencies: install the one you use. `@mild-ui/react` and `@mild-ui/vue` never depend on this package, so apps without charts pay nothing for it.

Load the mild-ui stylesheet once; it provides the `mild-chart` styles and the light and dark theme colors:

```ts
import "@mild-ui/core/dist/mild-ui.css";
```

## React

```tsx
import { BarChart, LineChart } from "@mild-ui/chart/react";

export function Revenue() {
  return (
    <LineChart
      title="Revenue by channel"
      categories={["Jan", "Feb", "Mar"]}
      series={[
        { name: "Online", values: [120, 150, 135] },
        { name: "Stores", values: [90, null, 110] }, // null is a gap
      ]}
    />
  );
}
```

## Vue

```vue
<script setup lang="ts">
import { LineChart } from "@mild-ui/chart/vue";
</script>

<template>
  <LineChart
    title="Revenue by channel"
    :categories="['Jan', 'Feb', 'Mar']"
    :series="[
      { name: 'Online', values: [120, 150, 135] },
      { name: 'Stores', values: [90, null, 110] },
    ]"
  />
</template>
```

## What you get

- **Up to four series.** Any beyond the fourth are left out, and the chart's summary says so.
- **Design-token colors.** Series use the info, success, warning and danger tones, so they follow the light and dark themes. Each series also has its own marker shape and line dash, so color is never the only cue.
- **A table equivalent.** The same data is rendered as a captioned table. It stays in the page for screen readers; a button (`tableVisible`, `defaultTableVisible`, `onTableVisibleChange` in React, `v-model:tableVisible` in Vue) shows it to everyone. The SVG itself is one image with a generated summary (`description` replaces it).
- **Readable at 360 px.** The drawing uses a 360 by 240 view box and scales to its container; x labels are skipped instead of overlapping.
- **States.** `loading`, `error` and an empty chart show a message (`loadingMessage`, `errorMessage`, `emptyMessage`) in the space of the drawing.
- **Locale-aware numbers.** `locale` feeds `Intl.NumberFormat`; `formatValue` takes over for currencies and units.

The framework-agnostic helpers (`normalizeChartData`, `createNiceScale`, `buildLineGeometry`, `buildBarGeometry`, `buildTableModel`) are exported from the package root, in case you want to draw something the components do not.
