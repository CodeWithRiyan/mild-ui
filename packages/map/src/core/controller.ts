import { keyboardAction } from "./keyboard.js";
import { createLayerManager, type LayerManager } from "./layers.js";
import type { FlyToTarget, LngLat, MapStatus, MapViewState } from "./map.types.js";
import type { LoadMaplibre, MapLibreEvent, MapLibreMap } from "./maplibre.types.js";
import { createMarkerManager, type MarkerManager } from "./markers.js";

export interface MapController {
  /** Brings the map in line with `state`. The map instance itself is never recreated. */
  update: (state: MapViewState) => void;
  flyTo: (target: FlyToTarget) => void;
  getMap: () => MapLibreMap | null;
  getStatus: () => MapStatus;
  /** Removes the map, its markers and listeners. Safe to call twice. */
  destroy: () => void;
}

export interface MapControllerOptions {
  container: HTMLElement;
  loadMaplibre: LoadMaplibre;
  state: MapViewState;
}

const sameLngLat = (a: LngLat, b: LngLat): boolean => a[0] === b[0] && a[1] === b[1];
const toError = (value: unknown): Error =>
  value instanceof Error ? value : new Error(String(value));

/**
 * Owns one MapLibre map for a container element. Framework wrappers create it once on mount,
 * call `update` whenever their props change, and `destroy` on unmount.
 */
export function createMapController({
  container,
  loadMaplibre,
  state: initialState,
}: MapControllerOptions): MapController {
  let state = initialState;
  let map: MapLibreMap | null = null;
  let status: MapStatus = "loading";
  let destroyed = false;
  let markers: MarkerManager | null = null;
  let layers: LayerManager | null = null;

  const setStatus = (next: MapStatus): void => {
    if (status === next) return;
    status = next;
    state.onStatusChange?.(next);
  };

  const fail = (error: unknown): void => {
    setStatus("error");
    state.onError?.(toError(error));
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!map || status !== "ready" || event.ctrlKey || event.metaKey || event.altKey) return;
    const action = keyboardAction(event.key, event.shiftKey);
    if (!action) return;
    event.preventDefault();
    if (action.type === "pan") map.panBy([action.dx, action.dy]);
    else if (action.direction === "in") map.zoomIn();
    else map.zoomOut();
  };

  const attachEvents = (created: MapLibreMap): void => {
    created.on("style.load", () => {
      setStatus("ready");
      layers?.sync(state.layers);
    });
    created.on("error", (event: MapLibreEvent) => {
      // After the style loaded, a failing tile is a gap in the picture, not a broken map.
      if (status === "loading") fail(event.error ?? new Error("The map failed to load"));
    });
    created.on("click", (event: MapLibreEvent) => {
      if (!event.lngLat || !event.point) return;
      state.onMapClick?.({
        lngLat: [event.lngLat.lng, event.lngLat.lat],
        point: [event.point.x, event.point.y],
      });
    });
    created.on("moveend", () => {
      const center = created.getCenter();
      state.onMoveEnd?.({ center: [center.lng, center.lat], zoom: created.getZoom() });
    });
  };

  const start = async (): Promise<void> => {
    try {
      const maplibre = await loadMaplibre();
      if (destroyed) return;
      const created = new maplibre.Map({
        container,
        style: state.mapStyle,
        center: [...state.center],
        zoom: state.zoom,
        // The attribution is rendered by the component so it is always visible; MapLibre's
        // own keyboard handler is replaced by ours, which also moves draggable markers.
        attributionControl: false,
        keyboard: false,
      });
      map = created;
      layers = createLayerManager(created);
      markers = createMarkerManager(maplibre, created, () => state);
      attachEvents(created);
      markers.sync(state.markers);
    } catch (error) {
      fail(error);
    }
  };

  const applyView = (previous: MapViewState, next: MapViewState): void => {
    if (!map) return;
    if (previous.mapStyle !== next.mapStyle) map.setStyle(next.mapStyle);
    if (previous.zoom !== next.zoom || !sameLngLat(previous.center, next.center)) {
      map.jumpTo({ center: [...next.center], zoom: next.zoom });
    }
  };

  container.addEventListener("keydown", onKeyDown);
  void start();

  return {
    update(next) {
      if (destroyed) return;
      const previous = state;
      state = next;
      applyView(previous, next);
      markers?.sync(next.markers);
      if (status === "ready") layers?.sync(next.layers);
    },
    flyTo(target) {
      if (!map || status !== "ready") return;
      map.flyTo({
        ...(target.center && { center: [...target.center] }),
        ...(target.zoom !== undefined && { zoom: target.zoom }),
        ...(target.duration !== undefined && { duration: target.duration }),
      });
    },
    getMap: () => map,
    getStatus: () => status,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      container.removeEventListener("keydown", onKeyDown);
      markers?.destroy();
      map?.remove();
      map = null;
      markers = null;
      layers = null;
    },
  };
}
