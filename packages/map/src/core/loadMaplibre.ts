import type { LoadMaplibre, MapLibreModule } from "./maplibre.types.js";

/**
 * Imports `maplibre-gl` on first use, so the (large) library stays out of the initial bundle and
 * out of server rendering. The cast is the one boundary where the real, wider API meets the
 * narrow interface this package depends on.
 */
export const loadMaplibre: LoadMaplibre = async () => {
  const module = await import("maplibre-gl");
  return module as unknown as MapLibreModule;
};
