"use client";

// packages/map/src/react/MapView.tsx
//
// A MapLibre map for React. One map instance lives for as long as the component is mounted;
// props only change what it shows. The map itself is driven by core/controller.
import * as React from "react";
import { createMapController, type MapController } from "../../core/controller.js";
import {
  DEFAULT_ATTRIBUTION,
  DEFAULT_ERROR_MESSAGE,
  DEFAULT_LABEL,
  DEFAULT_LOADING_MESSAGE,
  DEFAULT_ZOOM,
  KEYBOARD_HINT,
  isMapEmpty,
} from "../../core/defaults.js";
import { loadMaplibre as defaultLoadMaplibre } from "../../core/loadMaplibre.js";
import type {
  LngLat,
  MapHandlers,
  MapLayer,
  MapMarker,
  MapStatus,
  MapStyle,
  MapViewHandle,
  MapViewState,
} from "../../core/map.types.js";
import type { LoadMaplibre } from "../../core/maplibre.types.js";

const NO_MARKERS: readonly MapMarker[] = [];
const NO_LAYERS: readonly MapLayer[] = [];

export interface MapViewProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onError" | "onLoad">,
    Omit<MapHandlers, "onStatusChange"> {
  /** Style document URL or inline style. Changing it swaps the style on the same map. */
  mapStyle: MapStyle;
  /** `[longitude, latitude]` of the map center. Changing it moves the camera. */
  center: LngLat;
  zoom?: number;
  markers?: readonly MapMarker[];
  layers?: readonly MapLayer[];
  /** Credit for the map data, always shown on the map. Match it to your tile source. */
  attribution?: string;
  /** Accessible name of the map region. */
  label?: string;
  loadingMessage?: React.ReactNode;
  errorMessage?: React.ReactNode;
  /** Shown over a ready map that has no markers and no layers. */
  emptyMessage?: React.ReactNode;
  /** Supplies MapLibre. Defaults to importing `maplibre-gl`; override it to share or mock it. */
  loadMaplibre?: LoadMaplibre;
}

const joinClasses = (...names: Array<string | undefined>): string =>
  names.filter(Boolean).join(" ");

/**
 * MapLibre GL map. Needs the `maplibre-gl` peer dependency and its stylesheet
 * (`maplibre-gl/dist/maplibre-gl.css`). Focus the map and use the arrow keys to pan and
 * plus/minus to zoom; draggable markers move with the arrow keys while focused. Call `flyTo`
 * through a ref.
 */
export const MapView = React.forwardRef<MapViewHandle, MapViewProps>(function MapView(
  {
    mapStyle,
    center,
    zoom = DEFAULT_ZOOM,
    markers = NO_MARKERS,
    layers = NO_LAYERS,
    attribution = DEFAULT_ATTRIBUTION,
    label = DEFAULT_LABEL,
    loadingMessage = DEFAULT_LOADING_MESSAGE,
    errorMessage = DEFAULT_ERROR_MESSAGE,
    emptyMessage,
    loadMaplibre = defaultLoadMaplibre,
    onMapClick,
    onMoveEnd,
    onMarkerDragEnd,
    onError,
    className,
    ...rest
  },
  ref,
) {
  const hintId = React.useId();
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const controllerRef = React.useRef<MapController | null>(null);
  const [status, setStatus] = React.useState<MapStatus>("loading");

  const state: MapViewState = {
    mapStyle,
    center,
    zoom,
    markers,
    layers,
    onMapClick,
    onMoveEnd,
    onMarkerDragEnd,
    onError,
    onStatusChange: setStatus,
  };
  const stateRef = React.useRef(state);
  stateRef.current = state;

  React.useEffect(() => {
    const container = viewportRef.current;
    if (!container) return undefined;
    setStatus("loading");
    const controller = createMapController({ container, loadMaplibre, state: stateRef.current });
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [loadMaplibre]);

  // Runs after every render and is cheap: the controller only acts on what changed.
  React.useEffect(() => {
    controllerRef.current?.update(state);
  });

  React.useImperativeHandle(
    ref,
    () => ({
      flyTo: (target) => controllerRef.current?.flyTo(target),
      getMap: () => controllerRef.current?.getMap() ?? null,
    }),
    [],
  );

  const showEmpty = status === "ready" && isMapEmpty(markers.length, layers.length);
  return (
    <div {...rest} className={joinClasses("mild-map-view", className)} data-status={status}>
      <div
        ref={viewportRef}
        className="mild-map-view__viewport"
        role="region"
        aria-label={label}
        aria-describedby={hintId}
        aria-busy={status === "loading"}
        // Focusable so keyboard users can reach the pan and zoom keys (like a scroll region).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      />
      <span id={hintId} className="mild-map-view__hint">
        {KEYBOARD_HINT}
      </span>
      {status === "loading" && (
        <div role="status" className="mild-map-view__overlay mild-map-view__overlay--loading">
          {loadingMessage}
        </div>
      )}
      {status === "error" && (
        <div role="alert" className="mild-map-view__overlay mild-map-view__overlay--error">
          {errorMessage}
        </div>
      )}
      {showEmpty && emptyMessage != null && (
        <div role="status" className="mild-map-view__overlay mild-map-view__overlay--empty">
          {emptyMessage}
        </div>
      )}
      <p className="mild-map-view__attribution">{attribution}</p>
    </div>
  );
});
