// The slice of the MapLibre GL JS API this package drives. Declaring it here keeps the controller
// testable without WebGL and lets the real module be injected through `loadMaplibre`.

export interface MapLibreLngLat {
  lng: number;
  lat: number;
}

export interface MapLibreSource {
  setData?: (data: unknown) => void;
}

export interface MapLibreMap {
  on: (type: string, listener: (event: MapLibreEvent) => void) => unknown;
  remove: () => void;
  flyTo: (options: Record<string, unknown>) => unknown;
  jumpTo: (options: Record<string, unknown>) => unknown;
  panBy: (offset: [number, number], options?: Record<string, unknown>) => unknown;
  zoomIn: (options?: Record<string, unknown>) => unknown;
  zoomOut: (options?: Record<string, unknown>) => unknown;
  setStyle: (style: unknown) => unknown;
  getCenter: () => MapLibreLngLat;
  getZoom: () => number;
  project: (lngLat: [number, number]) => { x: number; y: number };
  unproject: (point: [number, number]) => MapLibreLngLat;
  addSource: (id: string, source: unknown) => unknown;
  getSource: (id: string) => MapLibreSource | undefined;
  removeSource: (id: string) => unknown;
  addLayer: (layer: unknown) => unknown;
  getLayer: (id: string) => unknown;
  removeLayer: (id: string) => unknown;
}

export interface MapLibreEvent {
  lngLat?: MapLibreLngLat;
  point?: { x: number; y: number };
  error?: Error;
}

export interface MapLibreMarker {
  setLngLat: (lngLat: [number, number]) => MapLibreMarker;
  getLngLat: () => MapLibreLngLat;
  setDraggable: (draggable: boolean) => MapLibreMarker;
  addTo: (map: MapLibreMap) => MapLibreMarker;
  remove: () => MapLibreMarker;
  on: (type: "dragend", listener: () => void) => MapLibreMarker;
}

export interface MapLibreModule {
  Map: new (options: Record<string, unknown>) => MapLibreMap;
  Marker: new (options: Record<string, unknown>) => MapLibreMarker;
}

/** Resolves the MapLibre module. The default loader imports `maplibre-gl` on demand. */
export type LoadMaplibre = () => Promise<MapLibreModule>;
