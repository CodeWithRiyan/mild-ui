import type { MapLibreMap } from "./maplibre.types.js";
import type { LayerSpecification, SourceSpecification, StyleSpecification } from "maplibre-gl";

/** A position as `[longitude, latitude]`, the order MapLibre and GeoJSON use. */
export type LngLat = readonly [longitude: number, latitude: number];

/** A map style: a style document URL or an inline style object. */
export type MapStyle = string | StyleSpecification;

export type MapStatus = "loading" | "ready" | "error";

export interface MapMarker {
  /** Stable identity: markers with the same id are moved, not recreated. */
  id: string;
  lngLat: LngLat;
  /** Accessible name of the marker. */
  label: string;
  /** Lets the user drag the marker, or move it with the arrow keys while it has focus. */
  draggable?: boolean;
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface MapLayer {
  /** Id of the layer; its data source gets the same id. */
  id: string;
  source: SourceSpecification;
  /** The layer definition without `id` and `source`, which this object supplies. */
  layer: DistributiveOmit<LayerSpecification, "id" | "source">;
}

export interface FlyToTarget {
  center?: LngLat;
  zoom?: number;
  /** Duration of the flight in ms. */
  duration?: number;
}

export interface MapClickEvent {
  lngLat: LngLat;
  /** Pixel position inside the map. */
  point: readonly [x: number, y: number];
}

export interface MapMoveEvent {
  center: LngLat;
  zoom: number;
}

export interface MapMarkerDragEvent {
  id: string;
  lngLat: LngLat;
}

export interface MapHandlers {
  onMapClick?: (event: MapClickEvent) => void;
  onMoveEnd?: (event: MapMoveEvent) => void;
  onMarkerDragEnd?: (event: MapMarkerDragEvent) => void;
  onStatusChange?: (status: MapStatus) => void;
  onError?: (error: Error) => void;
}

/** What the controller keeps in sync with the map. */
export interface MapViewState extends MapHandlers {
  mapStyle: MapStyle;
  center: LngLat;
  zoom: number;
  markers: readonly MapMarker[];
  layers: readonly MapLayer[];
}

/** Imperative API of a rendered map, exposed through a ref. */
export interface MapViewHandle {
  /** Animates the camera. Does nothing until the map is ready. */
  flyTo: (target: FlyToTarget) => void;
  /** The underlying MapLibre map, or `null` before it is created and after it is removed. */
  getMap: () => MapLibreMap | null;
}
