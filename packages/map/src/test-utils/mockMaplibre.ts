// A WebGL-free stand-in for maplibre-gl that records what the controller does to it.
import { vi, type Mock } from "vitest";
import type {
  LoadMaplibre,
  MapLibreEvent,
  MapLibreMap,
  MapLibreMarker,
  MapLibreModule,
  MapLibreSource,
} from "../core/maplibre.types";

type Listener = (event: MapLibreEvent) => void;

export interface MockMap extends MapLibreMap {
  options: Record<string, unknown>;
  emit: (type: string, event?: MapLibreEvent) => void;
  sources: Map<string, { spec: unknown; setData: Mock<(data: unknown) => void> }>;
  layers: Map<string, unknown>;
}

export interface MockMarker extends MapLibreMarker {
  options: Record<string, unknown>;
  position: [number, number];
  emitDragEnd: () => void;
  attached: MapLibreMap | null;
}

export interface MockMaplibre {
  module: MapLibreModule;
  load: LoadMaplibre;
  maps: MockMap[];
  markers: MockMarker[];
  MapConstructor: ReturnType<typeof vi.fn>;
}

function createMockMap(options: Record<string, unknown>): MockMap {
  const listeners = new Map<string, Listener[]>();
  const sources: MockMap["sources"] = new Map();
  const layers: MockMap["layers"] = new Map();
  let center = (options.center as [number, number] | undefined) ?? [0, 0];
  let zoom = (options.zoom as number | undefined) ?? 0;
  return {
    options,
    sources,
    layers,
    emit: (type, event = {}) => listeners.get(type)?.forEach((listener) => listener(event)),
    on: vi.fn((type: string, listener: Listener) => {
      listeners.set(type, [...(listeners.get(type) ?? []), listener]);
    }),
    remove: vi.fn(),
    flyTo: vi.fn(),
    jumpTo: vi.fn((target: Record<string, unknown>) => {
      center = (target.center as [number, number] | undefined) ?? center;
      zoom = (target.zoom as number | undefined) ?? zoom;
    }),
    panBy: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    setStyle: vi.fn(),
    getCenter: () => ({ lng: center[0], lat: center[1] }),
    getZoom: () => zoom,
    // One pixel is one degree: enough to assert on the movement of a keyboard-dragged marker.
    project: ([lng, lat]) => ({ x: lng, y: lat }),
    unproject: ([x, y]) => ({ lng: x, lat: y }),
    addSource: vi.fn((id: string, spec: unknown) => {
      sources.set(id, { spec, setData: vi.fn<(data: unknown) => void>() });
    }),
    getSource: (id: string): MapLibreSource | undefined => {
      const entry = sources.get(id);
      return entry && { setData: entry.setData };
    },
    removeSource: vi.fn((id: string) => sources.delete(id)),
    addLayer: vi.fn((layer: unknown) => layers.set((layer as { id: string }).id, layer)),
    getLayer: (id: string) => layers.get(id),
    removeLayer: vi.fn((id: string) => layers.delete(id)),
  };
}

function createMockMarker(options: Record<string, unknown>): MockMarker {
  const dragListeners: Array<() => void> = [];
  const marker: MockMarker = {
    options,
    position: [0, 0],
    attached: null,
    emitDragEnd: () => dragListeners.forEach((listener) => listener()),
    setLngLat: vi.fn((lngLat: [number, number]) => {
      marker.position = lngLat;
      return marker;
    }),
    getLngLat: () => ({ lng: marker.position[0], lat: marker.position[1] }),
    setDraggable: vi.fn((draggable: boolean) => {
      marker.options = { ...marker.options, draggable };
      return marker;
    }),
    addTo: vi.fn((map: MapLibreMap) => {
      marker.attached = map;
      // Like the real marker: its element lives inside the map's container.
      const container = (map as MockMap).options.container;
      if (container instanceof HTMLElement) container.append(marker.options.element as Node);
      return marker;
    }),
    remove: vi.fn(() => {
      (marker.options.element as HTMLElement | undefined)?.remove();
      marker.attached = null;
      return marker;
    }),
    on: vi.fn((_type: "dragend", listener: () => void) => {
      dragListeners.push(listener);
      return marker;
    }),
  };
  return marker;
}

/** Builds a fake MapLibre module; `load` is a `loadMaplibre` that resolves with it. */
export function createMockMaplibre(): MockMaplibre {
  const maps: MockMap[] = [];
  const markers: MockMarker[] = [];
  const MapConstructor = vi.fn(function (options: Record<string, unknown>) {
    const map = createMockMap(options);
    maps.push(map);
    return map;
  });
  const MarkerConstructor = vi.fn(function (options: Record<string, unknown>) {
    const marker = createMockMarker(options);
    markers.push(marker);
    return marker;
  });
  const module = {
    Map: MapConstructor,
    Marker: MarkerConstructor,
  } as unknown as MapLibreModule;
  return { module, load: () => Promise.resolve(module), maps, markers, MapConstructor };
}
