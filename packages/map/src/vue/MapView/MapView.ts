// packages/map/src/vue/MapView.ts
//
// A MapLibre map for Vue 3. One map instance lives for as long as the component is mounted;
// props only change what it shows. The map itself is driven by core/controller.
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
  type VNode,
} from "vue";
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
  FlyToTarget,
  LngLat,
  MapLayer,
  MapMarker,
  MapStatus,
  MapStyle,
  MapViewHandle,
  MapViewState,
} from "../../core/map.types.js";
import type { LoadMaplibre } from "../../core/maplibre.types.js";

let nextInstanceId = 0;

function overlay(kind: string, role: string, message: string): VNode {
  return h(
    "div",
    { role, class: `mild-map-view__overlay mild-map-view__overlay--${kind}` },
    message,
  );
}

/**
 * MapLibre GL map. Needs the `maplibre-gl` peer dependency and its stylesheet
 * (`maplibre-gl/dist/maplibre-gl.css`). Focus the map and use the arrow keys to pan and
 * plus/minus to zoom; draggable markers move with the arrow keys while focused. Call `flyTo`
 * through a template ref.
 */
export const MapView = defineComponent({
  name: "MapView",
  props: {
    /** Style document URL or inline style. Changing it swaps the style on the same map. */
    mapStyle: { type: [String, Object] as PropType<MapStyle>, required: true },
    /** `[longitude, latitude]` of the map center. Changing it moves the camera. */
    center: { type: Array as unknown as PropType<LngLat>, required: true },
    zoom: { type: Number, default: DEFAULT_ZOOM },
    markers: { type: Array as PropType<readonly MapMarker[]>, default: () => [] },
    layers: { type: Array as PropType<readonly MapLayer[]>, default: () => [] },
    /** Credit for the map data, always shown on the map. Match it to your tile source. */
    attribution: { type: String, default: DEFAULT_ATTRIBUTION },
    /** Accessible name of the map region. */
    label: { type: String, default: DEFAULT_LABEL },
    loadingMessage: { type: String, default: DEFAULT_LOADING_MESSAGE },
    errorMessage: { type: String, default: DEFAULT_ERROR_MESSAGE },
    /** Shown over a ready map that has no markers and no layers. */
    emptyMessage: { type: String, default: undefined },
    /** Supplies MapLibre. Defaults to importing `maplibre-gl`; override it to share or mock it. */
    loadMaplibre: { type: Function as PropType<LoadMaplibre>, default: defaultLoadMaplibre },
  },
  emits: {
    mapClick: (event: { lngLat: LngLat; point: readonly [number, number] }) => Boolean(event),
    moveEnd: (event: { center: LngLat; zoom: number }) => Boolean(event),
    markerDragEnd: (event: { id: string; lngLat: LngLat }) => Boolean(event),
    error: (error: Error) => Boolean(error),
  },
  setup(props, { emit, expose }) {
    const hintId = `mild-map-view-hint-${++nextInstanceId}`;
    const viewport = ref<HTMLElement | null>(null);
    const status = ref<MapStatus>("loading");
    let controller: MapController | null = null;

    const snapshot = (): MapViewState => ({
      mapStyle: props.mapStyle,
      center: props.center,
      zoom: props.zoom,
      markers: props.markers,
      layers: props.layers,
      onMapClick: (event) => emit("mapClick", event),
      onMoveEnd: (event) => emit("moveEnd", event),
      onMarkerDragEnd: (event) => emit("markerDragEnd", event),
      onError: (error) => emit("error", error),
      onStatusChange: (next) => {
        status.value = next;
      },
    });

    onMounted(() => {
      controller = createMapController({
        // Rendered by this component, so it exists once mounted.
        container: viewport.value as HTMLElement,
        loadMaplibre: props.loadMaplibre,
        state: snapshot(),
      });
    });
    watch(
      () => [props.mapStyle, props.center, props.zoom, props.markers, props.layers],
      () => controller?.update(snapshot()),
      { deep: true },
    );
    onBeforeUnmount(() => {
      controller?.destroy();
      controller = null;
    });

    const handle: MapViewHandle = {
      flyTo: (target: FlyToTarget) => controller?.flyTo(target),
      getMap: () => controller?.getMap() ?? null,
    };
    expose(handle);

    return () => {
      const emptyMessage = props.emptyMessage;
      const showEmpty =
        status.value === "ready" &&
        emptyMessage !== undefined &&
        isMapEmpty(props.markers.length, props.layers.length);
      return h("div", { class: "mild-map-view", "data-status": status.value }, [
        h("div", {
          ref: viewport,
          class: "mild-map-view__viewport",
          role: "region",
          "aria-label": props.label,
          "aria-describedby": hintId,
          "aria-busy": status.value === "loading" ? "true" : "false",
          tabindex: 0,
        }),
        h("span", { id: hintId, class: "mild-map-view__hint" }, KEYBOARD_HINT),
        status.value === "loading" ? overlay("loading", "status", props.loadingMessage) : null,
        status.value === "error" ? overlay("error", "alert", props.errorMessage) : null,
        showEmpty ? overlay("empty", "status", emptyMessage) : null,
        h("p", { class: "mild-map-view__attribution" }, props.attribution),
      ]);
    };
  },
});
