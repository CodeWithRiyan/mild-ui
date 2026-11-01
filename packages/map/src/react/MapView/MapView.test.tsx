import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { KEYBOARD_PAN_STEP } from "../../core/keyboard";
import type { MapLayer, MapMarker, MapViewHandle } from "../../core/map.types";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { createMockMaplibre, type MockMaplibre } from "../../test-utils/mockMaplibre";
import { MapView, type MapViewProps } from "./MapView";

const STYLE_URL = "https://example.test/style.json";
const JAKARTA: MapViewProps["center"] = [106.8, -6.2];

function setup(props: Partial<MapViewProps> = {}) {
  const mock = createMockMaplibre();
  const view = (extra: Partial<MapViewProps> = {}) => (
    <MapView
      mapStyle={STYLE_URL}
      center={JAKARTA}
      zoom={9}
      loadMaplibre={mock.load}
      {...props}
      {...extra}
    />
  );
  return { mock, view, ...render(view()) };
}

async function mapCreated(mock: MockMaplibre): Promise<void> {
  await waitFor(() => expect(mock.maps).toHaveLength(1));
}

async function mapReady(mock: MockMaplibre): Promise<void> {
  await mapCreated(mock);
  act(() => mock.maps[0]?.emit("style.load"));
}

describe("MapView lifecycle", () => {
  it("keeps one MapLibre instance across prop changes and removes it on unmount", async () => {
    const { mock, rerender, view, unmount } = setup();
    await mapReady(mock);
    for (let index = 0; index < 4; index++) {
      rerender(view({ zoom: 10 + index, center: [index, index], markers: [] }));
    }
    expect(mock.MapConstructor).toHaveBeenCalledTimes(1);
    expect(mock.maps[0]?.remove).not.toHaveBeenCalled();
    unmount();
    expect(mock.maps[0]?.remove).toHaveBeenCalledTimes(1);
  });

  it("still creates a single instance under StrictMode's double effect", async () => {
    const mock = createMockMaplibre();
    const { unmount } = render(
      <React.StrictMode>
        <MapView mapStyle={STYLE_URL} center={JAKARTA} loadMaplibre={mock.load} />
      </React.StrictMode>,
    );
    await mapCreated(mock);
    expect(mock.MapConstructor).toHaveBeenCalledTimes(1);
    unmount();
    expect(mock.maps[0]?.remove).toHaveBeenCalledTimes(1);
  });

  it("moves the camera and swaps the style on the same map", async () => {
    const { mock, rerender, view } = setup();
    await mapReady(mock);
    rerender(view({ center: [1, 2], zoom: 3, mapStyle: "https://example.test/dark.json" }));
    expect(mock.maps[0]?.jumpTo).toHaveBeenCalledWith({ center: [1, 2], zoom: 3 });
    expect(mock.maps[0]?.setStyle).toHaveBeenCalledWith("https://example.test/dark.json");
  });

  it("builds a new map when the loader changes", async () => {
    const first = createMockMaplibre();
    const second = createMockMaplibre();
    const { rerender } = render(
      <MapView mapStyle={STYLE_URL} center={JAKARTA} loadMaplibre={first.load} />,
    );
    await waitFor(() => expect(first.maps).toHaveLength(1));
    rerender(<MapView mapStyle={STYLE_URL} center={JAKARTA} loadMaplibre={second.load} />);
    await waitFor(() => expect(second.maps).toHaveLength(1));
    expect(first.maps[0]?.remove).toHaveBeenCalledTimes(1);
  });

  it("forwards extra attributes and the class name to the root", () => {
    setup({ className: "mine", id: "city-map" });
    expect(document.getElementById("city-map")).toHaveClass("mild-map-view", "mine");
  });
});

describe("MapView states", () => {
  it("shows a loading status, then hides it when the style has loaded", async () => {
    const { mock } = setup();
    expect(screen.getByRole("status")).toHaveTextContent("Loading map…");
    expect(screen.getByRole("region", { name: "Map" })).toHaveAttribute("aria-busy", "true");
    await mapReady(mock);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Map" })).toHaveAttribute("aria-busy", "false");
  });

  it("shows an alert and reports the error when MapLibre cannot load", async () => {
    const onError = vi.fn();
    render(
      <MapView
        mapStyle={STYLE_URL}
        center={JAKARTA}
        loadMaplibre={() => Promise.reject(new Error("offline"))}
        onError={onError}
        errorMessage="Peta tidak dapat dimuat."
      />,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("Peta tidak dapat dimuat.");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "offline" }));
    expect(screen.getByRole("region", { name: "Map" }).closest("[data-status]")).toHaveAttribute(
      "data-status",
      "error",
    );
  });

  it("shows the empty message only on a ready map without markers or layers", async () => {
    const marker: MapMarker = { id: "a", lngLat: [1, 2], label: "Office" };
    const { mock, rerender, view } = setup({ emptyMessage: "No places yet" });
    expect(screen.queryByText("No places yet")).not.toBeInTheDocument();
    await mapReady(mock);
    expect(screen.getByText("No places yet")).toBeInTheDocument();
    rerender(view({ markers: [marker] }));
    expect(screen.queryByText("No places yet")).not.toBeInTheDocument();
  });

  it("renders no empty overlay when no empty message was given", async () => {
    const { mock } = setup();
    await mapReady(mock);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("always renders the attribution, even when the map failed", async () => {
    render(
      <MapView
        mapStyle={STYLE_URL}
        center={JAKARTA}
        loadMaplibre={() => Promise.reject(new Error("offline"))}
        attribution="© Example Maps"
      />,
    );
    await screen.findByRole("alert");
    expect(screen.getByText("© Example Maps")).toBeVisible();
  });
});

describe("MapView events and API", () => {
  it("reports clicks on the map and the end of a move", async () => {
    const onMapClick = vi.fn();
    const onMoveEnd = vi.fn();
    const { mock } = setup({ onMapClick, onMoveEnd });
    await mapReady(mock);
    act(() => mock.maps[0]?.emit("click", { lngLat: { lng: 5, lat: 6 }, point: { x: 7, y: 8 } }));
    act(() => mock.maps[0]?.emit("moveend"));
    expect(onMapClick).toHaveBeenCalledWith({ lngLat: [5, 6], point: [7, 8] });
    expect(onMoveEnd).toHaveBeenCalledWith({ center: JAKARTA, zoom: 9 });
  });

  it("exposes flyTo and the underlying map through a ref", async () => {
    const mock = createMockMaplibre();
    const ref = React.createRef<MapViewHandle>();
    render(<MapView ref={ref} mapStyle={STYLE_URL} center={JAKARTA} loadMaplibre={mock.load} />);
    expect(ref.current?.getMap()).toBeNull();
    await mapReady(mock);
    ref.current?.flyTo({ center: [1, 2], zoom: 12, duration: 500 });
    expect(mock.maps[0]?.flyTo).toHaveBeenCalledWith({ center: [1, 2], zoom: 12, duration: 500 });
    expect(ref.current?.getMap()).toBe(mock.maps[0]);
  });
});

describe("MapView markers and layers", () => {
  const markers: MapMarker[] = [
    { id: "a", lngLat: [10, 10], label: "Office" },
    { id: "b", lngLat: [20, 20], label: "Warehouse", draggable: true },
  ];

  it("renders labelled markers; the draggable one is a focusable button", async () => {
    const { mock } = setup({ markers });
    await mapReady(mock);
    expect(screen.getByRole("img", { name: "Office" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Warehouse" })).toHaveAttribute("tabindex", "0");
  });

  it("reports where a marker was dropped", async () => {
    const onMarkerDragEnd = vi.fn();
    const { mock } = setup({ markers, onMarkerDragEnd });
    await mapReady(mock);
    mock.markers[1]?.setLngLat([30, 31]);
    mock.markers[1]?.emitDragEnd();
    expect(onMarkerDragEnd).toHaveBeenCalledWith({ id: "b", lngLat: [30, 31] });
  });

  it("moves a focused draggable marker with the arrow keys and leaves the map alone", async () => {
    const user = userEvent.setup();
    const onMarkerDragEnd = vi.fn();
    const { mock } = setup({ markers, onMarkerDragEnd });
    await mapReady(mock);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Warehouse" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(onMarkerDragEnd).toHaveBeenCalledWith({ id: "b", lngLat: [20, 20 + KEYBOARD_PAN_STEP] });
    expect(mock.maps[0]?.panBy).not.toHaveBeenCalled();
  });

  it("adds, updates and removes layers as the prop changes", async () => {
    const route: MapLayer = {
      id: "route",
      source: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      layer: { type: "line" },
    };
    const { mock, rerender, view } = setup({ layers: [route] });
    await mapReady(mock);
    expect(mock.maps[0]?.layers.has("route")).toBe(true);
    rerender(view({ layers: [] }));
    expect(mock.maps[0]?.layers.has("route")).toBe(false);
  });
});

describe("MapView keyboard (arrows pan, plus and minus zoom)", () => {
  async function focusedMap() {
    const user = userEvent.setup();
    const { mock } = setup();
    await mapReady(mock);
    await user.tab();
    expect(screen.getByRole("region", { name: "Map" })).toHaveFocus();
    return { user, map: mock.maps[0] };
  }

  it.each([
    ["{ArrowLeft}", [-KEYBOARD_PAN_STEP, 0]],
    ["{ArrowRight}", [KEYBOARD_PAN_STEP, 0]],
    ["{ArrowUp}", [0, -KEYBOARD_PAN_STEP]],
    ["{ArrowDown}", [0, KEYBOARD_PAN_STEP]],
  ])("%s pans the map", async (key, offset) => {
    const { user, map } = await focusedMap();
    await user.keyboard(key);
    expect(map?.panBy).toHaveBeenCalledWith(offset);
  });

  it("zooms in with + and out with -", async () => {
    const { user, map } = await focusedMap();
    await user.keyboard("+");
    await user.keyboard("-");
    expect(map?.zoomIn).toHaveBeenCalledTimes(1);
    expect(map?.zoomOut).toHaveBeenCalledTimes(1);
  });

  it("describes the keys to assistive technology", async () => {
    setup();
    expect(screen.getByRole("region", { name: "Map" })).toHaveAccessibleDescription(
      /arrow keys to pan/,
    );
  });
});

describe("MapView accessibility (axe-core)", () => {
  const markers: MapMarker[] = [
    { id: "a", lngLat: [10, 10], label: "Office" },
    { id: "b", lngLat: [20, 20], label: "Warehouse", draggable: true },
  ];

  it.each(THEMES)(
    "loading, ready and error have no serious violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const loading = setup({ markers });
        expect(await seriousAxeViolations(loading.container)).toEqual([]);
        await mapReady(loading.mock);
        expect(await seriousAxeViolations(loading.container)).toEqual([]);
        loading.unmount();

        const failed = render(
          <MapView
            mapStyle={STYLE_URL}
            center={JAKARTA}
            loadMaplibre={() => Promise.reject(new Error("offline"))}
          />,
        );
        await screen.findByRole("alert");
        expect(await seriousAxeViolations(failed.container)).toEqual([]);
      });
    },
  );
});
