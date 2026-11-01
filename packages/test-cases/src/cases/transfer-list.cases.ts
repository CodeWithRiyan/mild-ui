// Shared cases for <TransferList />: two multi-select listboxes and the buttons between them.
import type { ComponentCases } from "../types";

const items = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Bravo", disabled: true },
  { id: "c", label: "Charlie" },
];

export const transferListCases: ComponentCases = {
  component: "TransferList",
  cases: [
    {
      name: "is a labelled group of two multi-select listboxes",
      props: { items, defaultValue: ["c"] },
      query: { role: "group", name: "Transfer list" },
      expected: { classes: ["mild-transfer-list", "mild-transfer-list--md"] },
      parts: [
        {
          query: { role: "listbox", name: "Available" },
          attributes: { "aria-multiselectable": "true" },
          classes: ["mild-transfer-list__list"],
        },
        {
          query: { role: "listbox", name: "Selected" },
          attributes: { "aria-multiselectable": "true" },
        },
        { query: { role: "option", name: "Alpha" }, attributes: { "aria-selected": "false" } },
        { query: { role: "option", name: "Charlie" }, attributes: { "aria-selected": "false" } },
      ],
    },
    {
      name: "a disabled item cannot be picked",
      props: { items },
      query: { role: "option", name: "Bravo" },
      expected: { attributes: { "aria-disabled": "true" } },
    },
    {
      name: "the move buttons are disabled until there is something to move",
      props: { items },
      query: { role: "button", name: "Move selected to Selected" },
      expected: { attributes: { disabled: "" } },
      parts: [
        { query: { role: "button", name: "Move all to Selected" }, absentAttributes: ["disabled"] },
        {
          query: { role: "button", name: "Move selected to Available" },
          attributes: { disabled: "" },
        },
        { query: { role: "button", name: "Move all to Available" }, attributes: { disabled: "" } },
      ],
    },
    {
      name: "titles and labels are customizable",
      props: { items, sourceTitle: "Team", targetTitle: "Admins", label: "Roles" },
      query: { role: "group", name: "Roles" },
      parts: [
        { query: { role: "listbox", name: "Team" } },
        { query: { role: "button", name: "Move all to Admins" } },
      ],
    },
    {
      name: "searchable adds a search box to each list",
      props: { items, searchable: true },
      query: { role: "searchbox", name: "Search Available" },
      expected: { classes: ["mild-transfer-list__search"] },
      parts: [{ query: { role: "searchbox", name: "Search Selected" } }],
    },
    {
      name: "loading announces busy and replaces the lists",
      props: { items, loading: true },
      query: { role: "group", name: "Transfer list" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "status" } }],
    },
    {
      name: "an error shows an alert",
      props: { items, error: true, errorMessage: "Could not load the items" },
      query: { role: "alert" },
      expected: { text: "Could not load the items" },
    },
    {
      name: "an empty list shows the empty message in the source",
      props: { items: [], emptyMessage: "Nothing to move" },
      query: { selector: ".mild-transfer-list__message" },
      expected: { text: "Nothing to move" },
    },
  ],
};
