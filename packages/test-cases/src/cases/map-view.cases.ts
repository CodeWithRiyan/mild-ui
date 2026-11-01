// Shared cases for <MapView /> from @mild-ui/map, rendered with a loader that never resolves,
// so every case sees the initial loading state.
import type { ComponentCases } from "../types";

export const mapViewCases: ComponentCases = {
  component: "MapView",
  cases: [
    {
      name: "default: a focusable map region named Map, loading",
      props: {},
      expected: {
        classes: ["mild-map-view"],
        attributes: { "data-status": "loading" },
      },
      parts: [
        {
          query: { role: "region", name: "Map" },
          classes: ["mild-map-view__viewport"],
          attributes: { tabindex: "0", "aria-busy": "true" },
        },
      ],
    },
    {
      name: "label renames the map region",
      props: { label: "Store locations" },
      query: { role: "region", name: "Store locations" },
      expected: { classes: ["mild-map-view__viewport"] },
    },
    {
      name: "the loading message is announced politely",
      props: {},
      query: { role: "status" },
      expected: { classes: ["mild-map-view__overlay--loading"], text: "Loading map…" },
    },
    {
      name: "a custom loading message replaces the default",
      props: { loadingMessage: "Memuat peta…" },
      query: { role: "status" },
      expected: { text: "Memuat peta…" },
    },
    {
      name: "the attribution is always visible",
      props: {},
      query: { selector: ".mild-map-view__attribution" },
      expected: { text: "© OpenStreetMap contributors" },
    },
    {
      name: "a custom attribution replaces the default",
      props: { attribution: "© MapTiler © OpenStreetMap contributors" },
      query: { selector: ".mild-map-view__attribution" },
      expected: { text: "© MapTiler © OpenStreetMap contributors" },
    },
    {
      name: "the keyboard hint is rendered for assistive technology",
      props: {},
      query: { selector: ".mild-map-view__hint" },
      expected: { text: "Use the arrow keys to pan the map" },
    },
    {
      name: "extra class names land on the root",
      props: { className: "mine" },
      expected: { classes: ["mild-map-view", "mine"] },
    },
  ],
};

export default mapViewCases;
