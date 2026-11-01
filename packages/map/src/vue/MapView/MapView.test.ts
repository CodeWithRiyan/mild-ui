import { nextTick } from "vue";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { screen, waitFor } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { KEYBOARD_PAN_STEP } from "../../core/keyboard";
import type { MapLayer, MapMarker, MapViewHandle } from "../../core/map.types";
import { seriousAxeViolations, THEMES, withTheme } from "../../test-utils/axe";
import { createMockMaplibre, type MockMaplibre } from "../../test-utils/mockMaplibre";
import { MapView } from "./MapView";

const STYLE_URL = "https://example.test/style.json";
const JAKARTA: [number, number] = [106.8, -6.2];

const mounted: VueWrapper[] = [];
afterEach(() => {
  while (mounted.length > 0) mounted.pop()?.unmount();
});

function setup(props: Record<string, unknown> = {}) {
  const mock = createMockMaplibre();
  const wrapper = mount(MapView, {
    attachTo: document.body,
    props: { mapStyle: STYLE_URL, center: JAKARTA, zoom: 9, loadMaplibre: mock.load, ...props },
  });
  mounted.push(wrapper);
  return { mock, wrapper };
}

async function mapCreated(mock: MockMaplibre): Promise<void> {
  await waitFor(() => expect(mock.maps).toHaveLength(1));
}

async function mapReady(mock: MockMaplibre): Promise<void> {
  await mapCreated(mock);
  mock.maps[0]?.emit("style.load");
  await nextTick();
}

describe("MapView lifecycle", () => {
  it("keeps one MapLibre instance across prop changes and removes it on unmount", async () => {
    const { mock, wrapper } = setup();
    await mapReady(mock);
    for (let index = 0; index < 4; index++) {
      await wrapper.setProps({ zoom: 10 + index, center: [index, index] });
    }
    expect(mock.MapConstructor).toHaveBeenCalledTimes(1);
    expect(mock.maps[0]?.remove).not.toHaveBeenCalled();
    wrapper.unmount();
    mounted.pop();
    expect(mock.maps[0]?.remove).toHaveBeenCalledTimes(1);
  });

  it("moves the camera and swaps the style on the same map", async () => {
    const { mock, wrapper } = setup();
    await mapReady(mock);
    await wrapper.setProps({ center: [1, 2], zoom: 3, mapStyle: "https://example.test/dark.json" });
    expect(mock.maps[0]?.jumpTo).toHaveBeenCalledWith({ center: [1, 2], zoom: 3 });
    expect(mock.maps[0]?.setStyle).toHaveBeenCalledWith("https://example.test/dark.json");
  });

  it("notices a marker mutated in place", async () => {
    const markers: MapMarker[] = [{ id: "a", lngLat: [10, 10], label: "Office" }];
    const { mock, wrapper } = setup({ markers });
    await mapReady(mock);
    await wrapper.setProps({ markers: [{ id: "a", lngLat: [11, 12], label: "Office" }] });
    expect(mock.markers[0]?.position).toEqual([11, 12]);
  });

  it("falls back to the real loader when none is given", () => {
    const wrapper = mount(MapView, { props: { mapStyle: STYLE_URL, center: JAKARTA } });
    expect(wrapper.find(".mild-map-view").exists()).toBe(true);
    wrapper.unmount();
  });

  it("merges extra attributes and classes onto the root", () => {
    const { wrapper } = setup();
    const root = mount(MapView, {
      props: {
        mapStyle: STYLE_URL,
        center: JAKARTA,
        loadMaplibre: () => new Promise(() => undefined),
      },
      attrs: { id: "city-map", class: "mine" },
    });
    expect(root.element).toHaveClass("mild-map-view", "mine");
    expect(root.element).toHaveAttribute("id", "city-map");
    root.unmount();
    expect(wrapper.exists()).toBe(true);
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

  it("shows an alert and emits the error when MapLibre cannot load", async () => {
    const { wrapper } = setup({
      loadMaplibre: () => Promise.reject(new Error("offline")),
      errorMessage: "Peta tidak dapat dimuat.",
    });
    await flushPromises();
    expect(screen.getByRole("alert")).toHaveTextContent("Peta tidak dapat dimuat.");
    expect(wrapper.emitted("error")?.[0]?.[0]).toEqual(
      expect.objectContaining({ message: "offline" }),
    );
    expect(wrapper.element).toHaveAttribute("data-status", "error");
  });

  it("shows the empty message only on a ready map without markers or layers", async () => {
    const { mock, wrapper } = setup({ emptyMessage: "No places yet" });
    expect(screen.queryByText("No places yet")).not.toBeInTheDocument();
    await mapReady(mock);
    expect(screen.getByText("No places yet")).toBeInTheDocument();
    await wrapper.setProps({ markers: [{ id: "a", lngLat: [1, 2], label: "Office" }] });
    expect(screen.queryByText("No places yet")).not.toBeInTheDocument();
  });

  it("renders no empty overlay when no empty message was given", async () => {
    const { mock } = setup();
    await mapReady(mock);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("always renders the attribution, even when the map failed", async () => {
    setup({
      loadMaplibre: () => Promise.reject(new Error("offline")),
      attribution: "© Example Maps",
    });
    await flushPromises();
    expect(screen.getByText("© Example Maps")).toBeVisible();
  });
});

describe("MapView events and API", () => {
  it("emits clicks on the map, the end of a move and marker drops", async () => {
    const { mock, wrapper } = setup({
      markers: [{ id: "b", lngLat: [20, 20], label: "Warehouse", draggable: true }],
    });
    await mapReady(mock);
    mock.maps[0]?.emit("click", { lngLat: { lng: 5, lat: 6 }, point: { x: 7, y: 8 } });
    mock.maps[0]?.emit("moveend");
    mock.markers[0]?.setLngLat([30, 31]);
    mock.markers[0]?.emitDragEnd();
    expect(wrapper.emitted("mapClick")?.[0]).toEqual([{ lngLat: [5, 6], point: [7, 8] }]);
    expect(wrapper.emitted("moveEnd")?.[0]).toEqual([{ center: JAKARTA, zoom: 9 }]);
    expect(wrapper.emitted("markerDragEnd")?.[0]).toEqual([{ id: "b", lngLat: [30, 31] }]);
  });

  it("exposes flyTo and the underlying map", async () => {
    const { mock, wrapper } = setup();
    const handle = wrapper.vm as unknown as MapViewHandle;
    await mapCreated(mock);
    expect(handle.getMap()).toBe(mock.maps[0]);
    await mapReady(mock);
    handle.flyTo({ center: [1, 2], zoom: 12, duration: 500 });
    expect(mock.maps[0]?.flyTo).toHaveBeenCalledWith({ center: [1, 2], zoom: 12, duration: 500 });
  });

  it("does nothing after unmount", () => {
    const { wrapper } = setup();
    const handle = wrapper.vm as unknown as MapViewHandle;
    wrapper.unmount();
    mounted.pop();
    expect(() => handle.flyTo({ zoom: 3 })).not.toThrow();
    expect(handle.getMap()).toBeNull();
  });

  it("returns no map before it exists", () => {
    const { wrapper } = setup();
    expect((wrapper.vm as unknown as MapViewHandle).getMap()).toBeNull();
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

  it("moves a focused draggable marker with the arrow keys and leaves the map alone", async () => {
    const user = userEvent.setup();
    const { mock, wrapper } = setup({ markers });
    await mapReady(mock);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Warehouse" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(wrapper.emitted("markerDragEnd")?.[0]).toEqual([
      { id: "b", lngLat: [20, 20 + KEYBOARD_PAN_STEP] },
    ]);
    expect(mock.maps[0]?.panBy).not.toHaveBeenCalled();
  });

  it("adds and removes layers as the prop changes", async () => {
    const route: MapLayer = {
      id: "route",
      source: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
      layer: { type: "line" },
    };
    const { mock, wrapper } = setup({ layers: [route] });
    await mapReady(mock);
    expect(mock.maps[0]?.layers.has("route")).toBe(true);
    await wrapper.setProps({ layers: [] });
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

  it("describes the keys to assistive technology", () => {
    setup();
    expect(screen.getByRole("region", { name: "Map" })).toHaveAccessibleDescription(
      /arrow keys to pan/,
    );
  });
});

describe("MapView accessibility (axe-core)", () => {
  it.each(THEMES)(
    "loading, ready and error have no serious violation in the %s theme",
    async (theme) => {
      await withTheme(theme, async () => {
        const markers = [
          { id: "a", lngLat: [10, 10], label: "Office" },
          { id: "b", lngLat: [20, 20], label: "Warehouse", draggable: true },
        ];
        const { mock, wrapper } = setup({ markers });
        expect(await seriousAxeViolations(wrapper.element)).toEqual([]);
        await mapReady(mock);
        expect(await seriousAxeViolations(wrapper.element)).toEqual([]);

        const failed = setup({ loadMaplibre: () => Promise.reject(new Error("offline")) });
        await flushPromises();
        expect(await seriousAxeViolations(failed.wrapper.element)).toEqual([]);
      });
    },
  );
});
