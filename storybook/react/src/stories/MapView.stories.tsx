import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import { MapView } from "@mild-ui/map/react";
import type { MapLayer, MapMarker, MapViewHandle } from "@mild-ui/map/react";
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

const JAKARTA = [106.8456, -6.2088] as const;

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

const meta = {
  title: "Data Display/MapView",
  component: MapView,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A MapLibre GL map from `@mild-ui/map/react`. One map instance lives from mount to unmount while props change what it shows. Focus the map and use the arrow keys to pan and plus or minus to zoom; draggable markers move with the arrow keys while focused. Needs the `maplibre-gl` peer dependency and its stylesheet. The attribution is always visible: set it to match your tile source.",
      },
    },
  },
  args: { mapStyle: FLAT_STYLE, center: JAKARTA, zoom: 10 },
} satisfies Meta<typeof MapView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = { args: { markers: MARKERS } } satisfies Story;

export const WithLayers = { args: { markers: MARKERS, layers: [ROUTE] } } satisfies Story;

export const OpenStreetMapTiles = {
  args: {
    mapStyle: OPEN_STREET_MAP_STYLE,
    markers: MARKERS,
    attribution: "© OpenStreetMap contributors",
  },
} satisfies Story;

function DraggableDemo() {
  const [markers, setMarkers] = useState<MapMarker[]>(
    MARKERS.map((marker) => ({ ...marker, draggable: true })),
  );
  const [last, setLast] = useState("Drag a marker, or focus one and press an arrow key.");
  return (
    <div className="flex flex-col gap-2">
      <MapView
        mapStyle={FLAT_STYLE}
        center={JAKARTA}
        zoom={10}
        markers={markers}
        onMarkerDragEnd={({ id, lngLat }) => {
          setMarkers((current) =>
            current.map((marker) => (marker.id === id ? { ...marker, lngLat } : marker)),
          );
          setLast(`${id}: ${lngLat[0].toFixed(4)}, ${lngLat[1].toFixed(4)}`);
        }}
      />
      <output className="text-sm">{last}</output>
    </div>
  );
}

export const DraggableMarkers = { render: () => <DraggableDemo /> } satisfies Story;

function FlyToDemo() {
  const map = useRef<MapViewHandle>(null);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {MARKERS.map((marker) => (
          <button
            key={marker.id}
            type="button"
            className="rounded border px-3 py-1 text-sm"
            onClick={() => map.current?.flyTo({ center: marker.lngLat, zoom: 14 })}
          >
            Fly to {marker.label}
          </button>
        ))}
      </div>
      <MapView ref={map} mapStyle={FLAT_STYLE} center={JAKARTA} zoom={10} markers={MARKERS} />
    </div>
  );
}

export const FlyTo = { render: () => <FlyToDemo /> } satisfies Story;

function ClickDemo() {
  const [clicked, setClicked] = useState<string>("Click the map.");
  return (
    <div className="flex flex-col gap-2">
      <MapView
        mapStyle={FLAT_STYLE}
        center={JAKARTA}
        zoom={10}
        onMapClick={({ lngLat }) => setClicked(`${lngLat[0].toFixed(4)}, ${lngLat[1].toFixed(4)}`)}
      />
      <output className="text-sm">{clicked}</output>
    </div>
  );
}

export const ClickEvents = { render: () => <ClickDemo /> } satisfies Story;

/** A ready map with nothing on it shows the `emptyMessage`. */
export const Empty = { args: { emptyMessage: "No places to show yet." } } satisfies Story;

/** MapLibre is still loading: a polite status, and the map region is marked busy. */
export const Loading = {
  args: { loadMaplibre: () => new Promise(() => undefined), markers: MARKERS },
} satisfies Story;

/** MapLibre or WebGL is unavailable: an alert replaces the map. */
export const Error = {
  args: {
    loadMaplibre: () => Promise.reject(new globalThis.Error("MapLibre failed to load")),
    errorMessage: "The map could not be loaded. Check your connection and try again.",
  },
} satisfies Story;
