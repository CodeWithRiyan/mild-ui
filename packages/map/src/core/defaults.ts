export const DEFAULT_ZOOM = 1;
export const DEFAULT_LABEL = "Map";
export const DEFAULT_ATTRIBUTION = "© OpenStreetMap contributors";
export const DEFAULT_LOADING_MESSAGE = "Loading map…";
export const DEFAULT_ERROR_MESSAGE = "The map could not be loaded.";
export const KEYBOARD_HINT =
  "Use the arrow keys to pan the map, and plus and minus to zoom. Hold Shift to pan further.";

/** True when the map has nothing on it that a user could be missing. */
export const isMapEmpty = (markerCount: number, layerCount: number): boolean =>
  markerCount === 0 && layerCount === 0;
