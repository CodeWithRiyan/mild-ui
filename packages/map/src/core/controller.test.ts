import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMapController } from "./controller";
import type { MapController } from "./controller";
import { KEYBOARD_PAN_STEP } from "./keyboard";
import type { MapLayer, MapViewState } from "./map.types";
import { createMockMaplibre, type MockMaplibre } from "../test-utils/mockMaplibre";

const baseState: MapViewState = {
  mapStyle: "https://example.test/style.json",
  center: [106.8, -6.2],
  zoom: 9,
  markers: [],
  layers: [],
};

let mock: MockMaplibre;
let container: HTMLElement;
let controller: MapController;

/** Lets the controller's `await loadMaplibre()` settle. */
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

async function start(state: Partial<MapViewState> = {}): Promise<MapController> {
  controller = createMapController({
    container,
    loadMaplibre: mock.load,
    state: { ...baseState, ...state },
  });
  await flush();
  return controller;
}

function becomeReady(): void {
  mock.maps[0]?.emit("style.load");
}

beforeEach(() => {
  mock = createMockMaplibre();
  container = document.createElement("div");
  document.body.append(container);
});

afterEach(() => {
  controller?.destroy();
  container.remove();
});

describe("map lifecycle", () => {
  it("creates one map with the initial view, no built-in attribution or keyboard handler", async () => {
    await start();
    expect(mock.MapConstructor).toHaveBeenCalledTimes(1);
    expect(mock.maps[0]?.options).toMatchObject({
      container,
      style: baseState.mapStyle,
      center: baseState.center,
      zoom: baseState.zoom,
      attributionControl: false,
      keyboard: false,
    });
  });

  it("reports loading, then ready once the style has loaded", async () => {
    const onStatusChange = vi.fn();
    await start({ onStatusChange });
    expect(controller.getStatus()).toBe("loading");
    becomeReady();
    expect(controller.getStatus()).toBe("ready");
    expect(onStatusChange).toHaveBeenCalledWith("ready");
  });

  it("keeps one map across any number of updates", async () => {
    await start();
    becomeReady();
    for (let index = 0; index < 5; index++) {
      controller.update({ ...baseState, zoom: 10 + index, center: [index, index] });
    }
    expect(mock.MapConstructor).toHaveBeenCalledTimes(1);
    expect(mock.maps[0]?.remove).not.toHaveBeenCalled();
  });

  it("removes the map once on destroy, and destroy is idempotent", async () => {
    await start();
    controller.destroy();
    controller.destroy();
    expect(mock.maps[0]?.remove).toHaveBeenCalledTimes(1);
    expect(controller.getMap()).toBeNull();
  });

  it("never creates a map when destroyed before MapLibre has loaded", async () => {
    controller = createMapController({
      container,
      loadMaplibre: mock.load,
      state: baseState,
    });
    controller.destroy();
    await flush();
    expect(mock.MapConstructor).not.toHaveBeenCalled();
  });

  it("reports an error when MapLibre fails to load", async () => {
    const onError = vi.fn();
    const onStatusChange = vi.fn();
    controller = createMapController({
      container,
      loadMaplibre: () => Promise.reject(new Error("offline")),
      state: { ...baseState, onError, onStatusChange },
    });
    await flush();
    expect(controller.getStatus()).toBe("error");
    expect(onStatusChange).toHaveBeenCalledWith("error");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "offline" }));
  });

  it("reports an error when the map cannot be created (no WebGL)", async () => {
    const onError = vi.fn();
    mock.MapConstructor.mockImplementationOnce(() => {
      throw new Error("WebGL unsupported");
    });
    await start({ onError });
    expect(controller.getStatus()).toBe("error");
    expect(onError).toHaveBeenCalled();
  });

  it("wraps a non-Error rejection", async () => {
    const onError = vi.fn();
    controller = createMapController({
      container,
      loadMaplibre: () => Promise.reject("boom"),
      state: { ...baseState, onError },
    });
    await flush();
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it("treats a map error before the style loaded as a failure, and ignores later tile errors", async () => {
    const onError = vi.fn();
    await start({ onError });
    mock.maps[0]?.emit("error", { error: new Error("style 404") });
    expect(controller.getStatus()).toBe("error");
    expect(onError).toHaveBeenCalledTimes(1);

    controller.destroy();
    mock = createMockMaplibre();
    await start({ onError });
    becomeReady();
    mock.maps[0]?.emit("error", { error: new Error("tile 404") });
    expect(controller.getStatus()).toBe("ready");
  });

  it("uses a generic error when the map error carries none", async () => {
    const onError = vi.fn();
    await start({ onError });
    mock.maps[0]?.emit("error");
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });
});

describe("view and events", () => {
  it("jumps only when the center or zoom prop changed", async () => {
    await start();
    becomeReady();
    controller.update({ ...baseState });
    expect(mock.maps[0]?.jumpTo).not.toHaveBeenCalled();
    controller.update({ ...baseState, zoom: 12 });
    expect(mock.maps[0]?.jumpTo).toHaveBeenLastCalledWith({ center: baseState.center, zoom: 12 });
    controller.update({ ...baseState, zoom: 12, center: [1, 2] });
    expect(mock.maps[0]?.jumpTo).toHaveBeenCalledTimes(2);
  });

  it("applies a change that arrived before the map existed", async () => {
    controller = createMapController({ container, loadMaplibre: mock.load, state: baseState });
    controller.update({ ...baseState, zoom: 4 });
    await flush();
    expect(mock.maps[0]?.options.zoom).toBe(4);
  });

  it("swaps the style when it changes", async () => {
    await start();
    becomeReady();
    controller.update({ ...baseState, mapStyle: "https://example.test/dark.json" });
    expect(mock.maps[0]?.setStyle).toHaveBeenCalledWith("https://example.test/dark.json");
  });

  it("forwards clicks and the end of a move, using the latest handlers", async () => {
    const stale = vi.fn();
    const onMapClick = vi.fn();
    const onMoveEnd = vi.fn();
    await start({ onMapClick: stale });
    controller.update({ ...baseState, onMapClick, onMoveEnd });
    const map = mock.maps[0];
    map?.emit("click", { lngLat: { lng: 1, lat: 2 }, point: { x: 3, y: 4 } });
    map?.emit("moveend");
    expect(stale).not.toHaveBeenCalled();
    expect(onMapClick).toHaveBeenCalledWith({ lngLat: [1, 2], point: [3, 4] });
    expect(onMoveEnd).toHaveBeenCalledWith({ center: [106.8, -6.2], zoom: 9 });
  });

  it("ignores a click without a position", async () => {
    const onMapClick = vi.fn();
    await start({ onMapClick });
    mock.maps[0]?.emit("click", {});
    expect(onMapClick).not.toHaveBeenCalled();
  });

  it("flies the camera once ready, and not before", async () => {
    await start();
    controller.flyTo({ center: [1, 2], zoom: 5, duration: 100 });
    expect(mock.maps[0]?.flyTo).not.toHaveBeenCalled();
    becomeReady();
    controller.flyTo({ center: [1, 2], zoom: 5, duration: 100 });
    expect(mock.maps[0]?.flyTo).toHaveBeenCalledWith({ center: [1, 2], zoom: 5, duration: 100 });
  });
});

describe("markers", () => {
  const marker = { id: "a", lngLat: [1, 2] as const, label: "Office" };

  it("adds a labelled marker per entry and reuses it on update", async () => {
    await start({ markers: [marker] });
    expect(mock.markers).toHaveLength(1);
    const element = mock.markers[0]?.options.element as HTMLElement;
    expect(element).toHaveAttribute("role", "img");
    expect(element).toHaveAttribute("aria-label", "Office");
    expect(mock.markers[0]?.attached).toBe(mock.maps[0]);

    controller.update({
      ...baseState,
      markers: [{ ...marker, lngLat: [3, 4], label: "HQ" }],
    });
    expect(mock.markers).toHaveLength(1);
    expect(mock.markers[0]?.position).toEqual([3, 4]);
    expect(element).toHaveAttribute("aria-label", "HQ");
  });

  it("removes markers that are no longer listed", async () => {
    await start({ markers: [marker] });
    controller.update({ ...baseState, markers: [] });
    expect(mock.markers[0]?.remove).toHaveBeenCalled();
  });

  it("removes every marker on destroy", async () => {
    await start({ markers: [marker] });
    controller.destroy();
    expect(mock.markers[0]?.remove).toHaveBeenCalled();
  });

  it("makes a draggable marker a focusable button and reports where it was dropped", async () => {
    const onMarkerDragEnd = vi.fn();
    await start({ markers: [{ ...marker, draggable: true }], onMarkerDragEnd });
    const element = mock.markers[0]?.options.element as HTMLElement;
    expect(element).toHaveAttribute("role", "button");
    expect(element).toHaveAttribute("tabindex", "0");
    expect(mock.markers[0]?.options.draggable).toBe(true);

    mock.markers[0]?.setLngLat([9, 8]);
    mock.markers[0]?.emitDragEnd();
    expect(onMarkerDragEnd).toHaveBeenCalledWith({ id: "a", lngLat: [9, 8] });
  });

  it("switches a marker between fixed and draggable", async () => {
    await start({ markers: [marker] });
    const element = mock.markers[0]?.options.element as HTMLElement;
    expect(element).not.toHaveAttribute("tabindex");
    controller.update({ ...baseState, markers: [{ ...marker, draggable: true }] });
    expect(mock.markers[0]?.setDraggable).toHaveBeenCalledWith(true);
    expect(element).toHaveAttribute("tabindex", "0");
    controller.update({ ...baseState, markers: [marker] });
    expect(element).not.toHaveAttribute("tabindex");
    expect(element).toHaveAttribute("role", "img");
  });

  it("moves a focused draggable marker with the arrow keys instead of panning the map", async () => {
    const onMarkerDragEnd = vi.fn();
    await start({
      markers: [{ ...marker, lngLat: [10, 10], draggable: true }],
      onMarkerDragEnd,
    });
    const element = mock.markers[0]?.options.element as HTMLElement;
    const event = new KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true,
      cancelable: true,
    });
    element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(mock.markers[0]?.position).toEqual([10 + KEYBOARD_PAN_STEP, 10]);
    expect(onMarkerDragEnd).toHaveBeenCalledWith({
      id: "a",
      lngLat: [10 + KEYBOARD_PAN_STEP, 10],
    });
    expect(mock.maps[0]?.panBy).not.toHaveBeenCalled();
  });

  it("lets non-arrow keys on a marker through", async () => {
    await start({ markers: [{ ...marker, draggable: true }] });
    becomeReady();
    const element = mock.markers[0]?.options.element as HTMLElement;
    element.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
    expect(mock.maps[0]?.zoomIn).toHaveBeenCalled();
  });
});

describe("layers", () => {
  const layer: MapLayer = {
    id: "route",
    source: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    layer: { type: "line", paint: { "line-color": "#f00" } },
  };

  it("adds each layer with its source once the style has loaded", async () => {
    await start({ layers: [layer] });
    expect(mock.maps[0]?.addLayer).not.toHaveBeenCalled();
    becomeReady();
    expect(mock.maps[0]?.sources.has("route")).toBe(true);
    expect(mock.maps[0]?.layers.get("route")).toMatchObject({
      id: "route",
      source: "route",
      type: "line",
    });
  });

  it("removes layers that are no longer listed, with their source", async () => {
    await start({ layers: [layer] });
    becomeReady();
    controller.update({ ...baseState, layers: [] });
    expect(mock.maps[0]?.layers.has("route")).toBe(false);
    expect(mock.maps[0]?.sources.has("route")).toBe(false);
  });

  it("updates the data of a GeoJSON source without rebuilding the layer", async () => {
    await start({ layers: [layer] });
    becomeReady();
    const data = { type: "FeatureCollection", features: [] as unknown[], extra: 1 };
    controller.update({ ...baseState, layers: [{ ...layer, source: { type: "geojson", data } }] });
    expect(mock.maps[0]?.sources.get("route")?.setData).toHaveBeenCalledWith(data);
    expect(mock.maps[0]?.addLayer).toHaveBeenCalledTimes(1);
  });

  it("rebuilds a layer whose definition changed", async () => {
    await start({ layers: [layer] });
    becomeReady();
    controller.update({
      ...baseState,
      layers: [{ ...layer, layer: { type: "line", paint: { "line-color": "#00f" } } }],
    });
    expect(mock.maps[0]?.addLayer).toHaveBeenCalledTimes(2);
    expect(mock.maps[0]?.layers.get("route")).toMatchObject({ paint: { "line-color": "#00f" } });
  });

  it("rebuilds a source that is not GeoJSON when it changes", async () => {
    const raster: MapLayer = {
      id: "tiles",
      source: { type: "raster", tiles: ["https://a.test/{z}/{x}/{y}.png"] },
      layer: { type: "raster" },
    };
    await start({ layers: [raster] });
    becomeReady();
    controller.update({
      ...baseState,
      layers: [
        { ...raster, source: { type: "raster", tiles: ["https://b.test/{z}/{x}/{y}.png"] } },
      ],
    });
    expect(mock.maps[0]?.addSource).toHaveBeenCalledTimes(2);
  });

  it("adds layers listed after the map is ready, and again after a new style loads", async () => {
    await start();
    becomeReady();
    controller.update({ ...baseState, layers: [layer] });
    expect(mock.maps[0]?.layers.has("route")).toBe(true);
    mock.maps[0]?.layers.clear();
    mock.maps[0]?.sources.clear();
    mock.maps[0]?.emit("style.load");
    expect(mock.maps[0]?.layers.has("route")).toBe(true);
  });
});

describe("keyboard", () => {
  function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    container.dispatchEvent(event);
    return event;
  }

  it("pans with the arrow keys, further with Shift", async () => {
    await start();
    becomeReady();
    expect(press("ArrowLeft").defaultPrevented).toBe(true);
    expect(mock.maps[0]?.panBy).toHaveBeenLastCalledWith([-KEYBOARD_PAN_STEP, 0]);
    press("ArrowDown", { shiftKey: true });
    expect(mock.maps[0]?.panBy).toHaveBeenLastCalledWith([0, expect.any(Number)]);
  });

  it("zooms with plus and minus", async () => {
    await start();
    becomeReady();
    press("+");
    press("-");
    expect(mock.maps[0]?.zoomIn).toHaveBeenCalledTimes(1);
    expect(mock.maps[0]?.zoomOut).toHaveBeenCalledTimes(1);
  });

  it("leaves other keys and modified shortcuts alone", async () => {
    await start();
    becomeReady();
    expect(press("a").defaultPrevented).toBe(false);
    expect(press("ArrowLeft", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(mock.maps[0]?.panBy).not.toHaveBeenCalled();
  });

  it("does nothing before the map is ready, and stops listening after destroy", async () => {
    await start();
    expect(press("ArrowLeft").defaultPrevented).toBe(false);
    becomeReady();
    controller.destroy();
    expect(press("ArrowLeft").defaultPrevented).toBe(false);
  });
});
