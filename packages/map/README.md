# @mild-ui/map

A [MapLibre GL JS](https://maplibre.org/) map for [mild-ui](https://github.com/CodeWithRiyan/mild-ui), for React and Vue in one package. `MapView` keeps one map instance from mount to unmount while its props change what the map shows.

```bash
npm install @mild-ui/map maplibre-gl
```

`maplibre-gl` is a required peer dependency. `react`, `react-dom` and `vue` are optional peers: install the one you use. The package has no runtime dependencies, and `@mild-ui/react` and `@mild-ui/vue` never depend on it, so apps without a map pay nothing for MapLibre.

Load the MapLibre stylesheet once, next to the mild-ui one:

```ts
import "maplibre-gl/dist/maplibre-gl.css";
import "@mild-ui/core/dist/mild-ui.css"; // provides the mild-map-view styles
```

## React

```tsx
import { useRef } from "react";
import { MapView, type MapViewHandle } from "@mild-ui/map/react";

export function Offices() {
  const map = useRef<MapViewHandle>(null);
  return (
    <MapView
      ref={map}
      mapStyle="https://demotiles.maplibre.org/style.json"
      center={[106.8456, -6.2088]}
      zoom={10}
      attribution="© MapLibre contributors"
      markers={[{ id: "hq", lngLat: [106.8272, -6.1754], label: "Head office", draggable: true }]}
      onMapClick={({ lngLat }) => console.log(lngLat)}
      onMarkerDragEnd={({ id, lngLat }) => console.log(id, lngLat)}
    />
  );
}
// map.current?.flyTo({ center: [107.6, -6.9], zoom: 12 })
```

## Vue

```vue
<script setup lang="ts">
import { ref } from "vue";
import { MapView, type MapViewHandle } from "@mild-ui/map/vue";

const map = ref<MapViewHandle | null>(null);
</script>

<template>
  <MapView
    ref="map"
    map-style="https://demotiles.maplibre.org/style.json"
    :center="[106.8456, -6.2088]"
    :zoom="10"
    attribution="© MapLibre contributors"
    @map-click="({ lngLat }) => console.log(lngLat)"
  />
</template>
```

## Props

| Prop                                             | Description                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `mapStyle`                                       | Style URL or inline style object. Changing it swaps the style on the same map.                  |
| `center`, `zoom`                                 | `[longitude, latitude]` and zoom level. Changing them moves the camera.                         |
| `markers`                                        | `{ id, lngLat, label, draggable? }`. Labelled; draggable markers are focusable buttons.         |
| `layers`                                         | `{ id, source, layer }`: a source and the layer drawn from it. Added once the style has loaded. |
| `attribution`                                    | Credit for the map data. Always shown; set it to match your tile source.                        |
| `label`                                          | Accessible name of the map region (default `Map`).                                              |
| `loadingMessage`, `errorMessage`, `emptyMessage` | Text of the loading status, the error alert and the empty hint.                                 |
| `loadMaplibre`                                   | Supplies MapLibre instead of importing `maplibre-gl`: share an instance, or mock it in tests.   |

Events: `onMapClick`, `onMoveEnd`, `onMarkerDragEnd`, `onError` (Vue: `mapClick`, `moveEnd`, `markerDragEnd`, `error`). The handle exposes `flyTo({ center, zoom, duration })` and `getMap()`.

## Accessibility

- The map is a focusable `region`. The arrow keys pan (Shift pans further), `+` and `-` zoom. A visually hidden hint describes the keys.
- A focused draggable marker moves with the arrow keys instead of panning the map; both mouse drops and key presses call `onMarkerDragEnd`.
- Loading is a polite `status`, a failure to load MapLibre or WebGL is an `alert`, and an empty map can explain itself with `emptyMessage`.

## Framework-agnostic controller

The root entry exports the controller both components use, for other frameworks: `createMapController({ container, loadMaplibre, state })` returns `update`, `flyTo`, `getMap`, `getStatus` and `destroy`.

## License

MIT
