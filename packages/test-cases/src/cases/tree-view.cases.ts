// Shared cases for <TreeView />: the WAI-ARIA tree pattern with a flat list of rows.
import type { ComponentCases } from "../types";

const nodes = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.tsx" },
      { id: "lib", label: "lib", children: [{ id: "util", label: "util.ts" }] },
    ],
  },
  { id: "docs", label: "docs", disabled: true },
  { id: "readme", label: "README.md" },
];

const manyNodes = Array.from({ length: 1000 }, (_, index) => ({
  id: `n${index}`,
  label: `Node ${index}`,
}));

export const treeViewCases: ComponentCases = {
  component: "TreeView",
  cases: [
    {
      name: "is a labelled tree; its rows report level, position and size",
      props: { nodes, defaultExpanded: ["src"], label: "Files" },
      query: { role: "tree", name: "Files" },
      expected: { classes: ["mild-tree-view__tree"], absentAttributes: ["aria-multiselectable"] },
      parts: [
        { query: { selector: ".mild-tree-view" }, classes: ["mild-tree-view--md"] },
        {
          query: { role: "treeitem", name: "src" },
          attributes: {
            "aria-level": "1",
            "aria-posinset": "1",
            "aria-setsize": "3",
            "aria-expanded": "true",
          },
        },
        {
          query: { role: "treeitem", name: "App.tsx" },
          attributes: { "aria-level": "2", "aria-posinset": "1", "aria-setsize": "2" },
          absentAttributes: ["aria-expanded"],
        },
      ],
    },
    {
      name: "children stay hidden under a collapsed parent",
      props: { nodes, label: "Files" },
      query: { role: "treeitem", name: "src" },
      expected: { attributes: { "aria-expanded": "false" } },
    },
    {
      name: "one row is the tab stop and the others are reached with the arrow keys",
      props: { nodes, label: "Files" },
      query: { role: "treeitem", name: "src" },
      expected: { attributes: { tabindex: "0" } },
      parts: [{ query: { role: "treeitem", name: "README.md" }, attributes: { tabindex: "-1" } }],
    },
    {
      name: "the selected rows are marked and a disabled row says so",
      props: { nodes, defaultSelected: ["readme"], label: "Files" },
      query: { role: "treeitem", name: "README.md" },
      expected: { attributes: { "aria-selected": "true" } },
      parts: [
        { query: { role: "treeitem", name: "docs" }, attributes: { "aria-disabled": "true" } },
      ],
    },
    {
      name: "multiple selection is announced on the tree",
      props: { nodes, selectionMode: "multiple", label: "Files" },
      query: { role: "tree", name: "Files" },
      expected: { attributes: { "aria-multiselectable": "true" } },
    },
    {
      name: "a virtualized tree renders only the rows in view and reports the set size",
      props: {
        nodes: manyNodes,
        virtualized: true,
        height: 96,
        rowHeight: 32,
        overscan: 0,
        label: "Nodes",
      },
      query: { role: "tree", name: "Nodes" },
      expected: { classes: ["mild-tree-view__tree"] },
      parts: [
        { query: { selector: ".mild-tree-view--virtualized" } },
        { query: { role: "treeitem", name: "Node 0" }, attributes: { "aria-setsize": "1000" } },
      ],
    },
    {
      name: "an empty tree shows the empty message",
      props: { nodes: [], emptyMessage: "No files", label: "Files" },
      query: { selector: ".mild-tree-view__message" },
      expected: { text: "No files" },
    },
    {
      name: "loading announces busy and replaces the rows",
      props: { nodes, loading: true, label: "Files" },
      query: { selector: ".mild-tree-view" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "status" } }],
    },
    {
      name: "an error shows an alert",
      props: { nodes, error: true, errorMessage: "Could not load files", label: "Files" },
      query: { role: "alert" },
      expected: { text: "Could not load files" },
    },
  ],
};
