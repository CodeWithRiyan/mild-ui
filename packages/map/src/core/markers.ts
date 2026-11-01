import { keyboardAction } from "./keyboard.js";
import type { LngLat, MapHandlers, MapMarker } from "./map.types.js";
import type { MapLibreMap, MapLibreMarker, MapLibreModule } from "./maplibre.types.js";

export interface MarkerManager {
  /** Adds, moves, updates and removes markers so the map shows exactly `markers`. */
  sync: (markers: readonly MapMarker[]) => void;
  destroy: () => void;
}

interface MarkerEntry {
  marker: MapLibreMarker;
  element: HTMLElement;
  config: MapMarker;
}

const MARKER_CLASS = "mild-map-view__marker";

/** A private copy, so a consumer mutating its marker objects in place still shows up as a diff. */
const snapshotOf = (config: MapMarker): MapMarker => ({
  ...config,
  lngLat: [config.lngLat[0], config.lngLat[1]],
});

function toLngLat(position: { lng: number; lat: number }): LngLat {
  return [position.lng, position.lat];
}

/** Draggable markers are buttons a keyboard user can focus; fixed ones are plain images. */
function describeElement(element: HTMLElement, config: MapMarker): void {
  element.setAttribute("aria-label", config.label);
  if (config.draggable) {
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", "0");
    element.setAttribute("aria-roledescription", "draggable marker");
    return;
  }
  element.setAttribute("role", "img");
  element.removeAttribute("tabindex");
  element.removeAttribute("aria-roledescription");
}

export function createMarkerManager(
  maplibre: MapLibreModule,
  map: MapLibreMap,
  getHandlers: () => MapHandlers,
): MarkerManager {
  const entries = new Map<string, MarkerEntry>();

  const reportDrop = (entry: MarkerEntry): void => {
    getHandlers().onMarkerDragEnd?.({
      id: entry.config.id,
      lngLat: toLngLat(entry.marker.getLngLat()),
    });
  };

  // Arrow keys move a focused draggable marker; the map must not pan underneath it.
  const moveWithKeyboard = (entry: MarkerEntry, event: KeyboardEvent): void => {
    if (!entry.config.draggable || event.ctrlKey || event.metaKey || event.altKey) return;
    const action = keyboardAction(event.key, event.shiftKey);
    if (action?.type !== "pan") return;
    event.preventDefault();
    event.stopPropagation();
    const current = map.project(toLngLat(entry.marker.getLngLat()) as [number, number]);
    const next = map.unproject([current.x + action.dx, current.y + action.dy]);
    entry.marker.setLngLat([next.lng, next.lat]);
    reportDrop(entry);
  };

  const create = (config: MapMarker): MarkerEntry => {
    const element = document.createElement("div");
    element.className = MARKER_CLASS;
    describeElement(element, config);
    const marker = new maplibre.Marker({ element, draggable: Boolean(config.draggable) });
    const entry: MarkerEntry = { marker, element, config: snapshotOf(config) };
    marker.setLngLat([...config.lngLat]).addTo(map);
    marker.on("dragend", () => reportDrop(entry));
    element.addEventListener("keydown", (event) => moveWithKeyboard(entry, event));
    return entry;
  };

  const update = (entry: MarkerEntry, config: MapMarker): void => {
    const previous = entry.config;
    entry.config = snapshotOf(config);
    if (previous.lngLat[0] !== config.lngLat[0] || previous.lngLat[1] !== config.lngLat[1]) {
      entry.marker.setLngLat([...config.lngLat]);
    }
    if (Boolean(previous.draggable) !== Boolean(config.draggable)) {
      entry.marker.setDraggable(Boolean(config.draggable));
    }
    describeElement(entry.element, config);
  };

  const sync = (markers: readonly MapMarker[]): void => {
    const wanted = new Set(markers.map((config) => config.id));
    for (const [id, entry] of entries) {
      if (wanted.has(id)) continue;
      entry.marker.remove();
      entries.delete(id);
    }
    for (const config of markers) {
      const existing = entries.get(config.id);
      if (existing) update(existing, config);
      else entries.set(config.id, create(config));
    }
  };

  const destroy = (): void => {
    for (const entry of entries.values()) entry.marker.remove();
    entries.clear();
  };

  return { sync, destroy };
}
