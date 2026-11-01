---
"@mild-ui/map": minor
"@mild-ui/core": minor
---

New `@mild-ui/map` package with `MapView` for React (`@mild-ui/map/react`) and Vue (`@mild-ui/map/vue`), built on a `maplibre-gl` peer dependency (React and Vue stay optional peers). One MapLibre instance lives from mount to unmount while props change what it shows: `flyTo` through a ref, click and move events, labelled markers, draggable markers (also moved with the arrow keys), GeoJSON layers, loading, error and empty states, a visible attribution and keyboard pan and zoom (arrows, plus, minus). The framework-agnostic controller is exported from the package root. `@mild-ui/core` gains the `mild-map-view` stylesheet.
