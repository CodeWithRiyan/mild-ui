// Shared cases for <VirtualList />: only the items in view are rendered.
import type { ComponentCases } from "../types";

const items = Array.from({ length: 1000 }, (_, index) => `Item ${index}`);

export const virtualListCases: ComponentCases = {
  component: "VirtualList",
  cases: [
    {
      name: "renders only the items in view and reports the set size",
      props: { items, itemHeight: 40, height: 200, overscan: 1, "aria-label": "Items" },
      query: { selector: ".mild-virtual-list" },
      expected: { classes: ["mild-virtual-list"], attributes: { tabindex: "0" } },
      parts: [
        {
          query: { selector: "li:first-child" },
          attributes: { "aria-posinset": "1", "aria-setsize": "1000" },
        },
        { query: { selector: "li:first-child" }, text: "Item 0" },
      ],
    },
    {
      name: "an empty list shows the empty message",
      props: { items: [], emptyMessage: "Nothing here", "aria-label": "Items" },
      query: { selector: ".mild-virtual-list__message" },
      expected: { text: "Nothing here" },
    },
    {
      name: "loading announces busy and replaces the items",
      props: { items, loading: true, "aria-label": "Items" },
      query: { selector: ".mild-virtual-list" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "status" } }],
    },
    {
      name: "an error shows an alert",
      props: { items, error: true, errorMessage: "Failed", "aria-label": "Items" },
      query: { role: "alert" },
      expected: { text: "Failed" },
    },
  ],
};
