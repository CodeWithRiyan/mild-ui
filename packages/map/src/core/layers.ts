import type { MapLayer } from "./map.types.js";
import type { MapLibreMap } from "./maplibre.types.js";

export interface LayerManager {
  /** Adds, updates and removes layers so the style has exactly `layers`. Needs a loaded style. */
  sync: (layers: readonly MapLayer[]) => void;
}

interface KnownLayer {
  config: MapLayer;
  sourceKey: string;
  layerKey: string;
}

const keysOf = (config: MapLayer): Pick<KnownLayer, "sourceKey" | "layerKey"> => ({
  sourceKey: JSON.stringify(config.source),
  layerKey: JSON.stringify(config.layer),
});

export function createLayerManager(map: MapLibreMap): LayerManager {
  const known = new Map<string, KnownLayer>();

  const remove = (id: string): void => {
    if (map.getLayer(id)) map.removeLayer(id);
    if (map.getSource(id)) map.removeSource(id);
    known.delete(id);
  };

  const add = (config: MapLayer): void => {
    // The source shares the layer's id: one layer owns one source.
    map.addSource(config.id, config.source);
    map.addLayer({ ...config.layer, id: config.id, source: config.id });
    known.set(config.id, { config, ...keysOf(config) });
  };

  // GeoJSON data can be swapped in place; any other source type is rebuilt.
  const updateSource = (previous: KnownLayer, config: MapLayer): void => {
    const source = map.getSource(config.id);
    if (
      config.source.type === "geojson" &&
      previous.config.source.type === "geojson" &&
      source?.setData
    ) {
      source.setData(config.source.data);
      known.set(config.id, { config, ...keysOf(config) });
      return;
    }
    remove(config.id);
    add(config);
  };

  const apply = (config: MapLayer): void => {
    const previous = known.get(config.id);
    // A new style drops every layer: `getLayer` is the truth, `known` only the last request.
    if (!previous || !map.getLayer(config.id)) {
      remove(config.id);
      add(config);
      return;
    }
    const next = keysOf(config);
    if (next.layerKey !== previous.layerKey) {
      remove(config.id);
      add(config);
    } else if (next.sourceKey !== previous.sourceKey) {
      updateSource(previous, config);
    }
  };

  const sync = (layers: readonly MapLayer[]): void => {
    const wanted = new Set(layers.map((config) => config.id));
    for (const id of [...known.keys()]) {
      if (!wanted.has(id)) remove(id);
    }
    layers.forEach(apply);
  };

  return { sync };
}
