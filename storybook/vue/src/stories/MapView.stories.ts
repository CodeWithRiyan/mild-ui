import type { Meta, StoryObj } from "@storybook/vue3";
import { ref } from "vue";
import { MapView } from "@mild-ui/map/vue";
import type { MapLayer, MapMarker, MapViewHandle } from "@mild-ui/map/vue";
import "maplibre-gl/dist/maplibre-gl.css";

/** A style with no network dependency: a flat background, so the stories render offline. */
const FLAT_STYLE = {
  version: 8 as const,
  sources: {},
  layers: [
    { id: "background", type: "background" as const, paint: { "background-color": "#dbe4ea" } },
  ],
};

const OPEN_STREET_MAP_STYLE = {
  version: 8 as const,
  sources: {
    osm: {
      type: "raster" as const,
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [{ id: "osm", type: "raster" as const, source: "osm" }],
};

const JAKARTA: [number, number] = [106.8456, -6.2088];

const MARKERS: MapMarker[] = [
  { id: "monas", lngLat: [106.8272, -6.1754], label: "Monas" },
  { id: "kota", lngLat: [106.8133, -6.1352], label: "Kota Tua" },
  { id: "senayan", lngLat: [106.8, -6.2186], label: "Senayan" },
];

const ROUTE: MapLayer = {
  id: "route",
  source: {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: MARKERS.map((marker) => [...marker.lngLat]) },
    },
  },
  layer: { type: "line", paint: { "line-color": "#2563eb", "line-width": 4 } },
};

const meta: Meta<typeof MapView> = {
  title: "Data Display/MapView",
  component: MapView,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A MapLibre GL map from `@mild-ui/map/vue`. One map instance lives from mount to unmount while props change what it shows. Focus the map and use the arrow keys to pan and plus or minus to zoom; draggable markers move with the arrow keys while focused. Needs the `maplibre-gl` peer dependency and its stylesheet. The attribution is always visible: set it to match your tile source.",
      },
    },
  },
  args: { mapStyle: FLAT_STYLE, center: JAKARTA, zoom: 10 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj<typeof MapView>;

const render: Story["render"] = (args) => ({
  components: { MapView },
  setup: () => ({ args }),
  template: '<MapView v-bind="args" />',
});

export const Default: Story = { render, args: { markers: MARKERS } };

export const WithLayers: Story = { render, args: { markers: MARKERS, layers: [ROUTE] } };

export const OpenStreetMapTiles: Story = {
  render,
  args: {
    mapStyle: OPEN_STREET_MAP_STYLE,
    markers: MARKERS,
    attribution: "© OpenStreetMap contributors",
  },
};

export const DraggableMarkers: Story = {
  render: () => ({
    components: { MapView },
    setup: () => {
      const markers = ref<MapMarker[]>(MARKERS.map((marker) => ({ ...marker, draggable: true })));
      const last = ref("Drag a marker, or focus one and press an arrow key.");
      const onMarkerDragEnd = ({
        id,
        lngLat,
      }: {
        id: string;
        lngLat: readonly [number, number];
      }) => {
        markers.value = markers.value.map((marker) =>
          marker.id === id ? { ...marker, lngLat } : marker,
        );
        last.value = `${id}: ${lngLat[0].toFixed(4)}, ${lngLat[1].toFixed(4)}`;
      };
      return { markers, last, onMarkerDragEnd, style: FLAT_STYLE, center: JAKARTA };
    },
    template: `
      <div class="flex flex-col gap-2">
        <MapView :map-style="style" :center="center" :zoom="10" :markers="markers" @marker-drag-end="onMarkerDragEnd" />
        <output class="text-sm">{{ last }}</output>
      </div>
    `,
  }),
};

export const FlyTo: Story = {
  render: () => ({
    components: { MapView },
    setup: () => {
      const map = ref<MapViewHandle | null>(null);
      const flyTo = (marker: MapMarker) => map.value?.flyTo({ center: marker.lngLat, zoom: 14 });
      return { map, flyTo, markers: MARKERS, style: FLAT_STYLE, center: JAKARTA };
    },
    template: `
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap gap-2">
          <button v-for="marker in markers" :key="marker.id" type="button" class="rounded border px-3 py-1 text-sm" @click="flyTo(marker)">
            Fly to {{ marker.label }}
          </button>
        </div>
        <MapView ref="map" :map-style="style" :center="center" :zoom="10" :markers="markers" />
      </div>
    `,
  }),
};

export const ClickEvents: Story = {
  render: () => ({
    components: { MapView },
    setup: () => {
      const clicked = ref("Click the map.");
      const onMapClick = ({ lngLat }: { lngLat: readonly [number, number] }) => {
        clicked.value = `${lngLat[0].toFixed(4)}, ${lngLat[1].toFixed(4)}`;
      };
      return { clicked, onMapClick, style: FLAT_STYLE, center: JAKARTA };
    },
    template: `
      <div class="flex flex-col gap-2">
        <MapView :map-style="style" :center="center" :zoom="10" @map-click="onMapClick" />
        <output class="text-sm">{{ clicked }}</output>
      </div>
    `,
  }),
};

/** A ready map with nothing on it shows the `emptyMessage`. */
export const Empty: Story = { render, args: { emptyMessage: "No places to show yet." } };

/** MapLibre is still loading: a polite status, and the map region is marked busy. */
export const Loading: Story = {
  render,
  args: { loadMaplibre: () => new Promise(() => undefined), markers: MARKERS },
};

/** MapLibre or WebGL is unavailable: an alert replaces the map. */
export const Error: Story = {
  render,
  args: {
    loadMaplibre: () => Promise.reject(new globalThis.Error("MapLibre failed to load")),
    errorMessage: "The map could not be loaded. Check your connection and try again.",
  },
};
