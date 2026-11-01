// Shared cases for <Pagination />: page and cursor navigation.
import type { ComponentCases } from "../types";

export const paginationCases: ComponentCases = {
  component: "Pagination",
  cases: [
    {
      name: "page mode is a labelled navigation with the current page marked",
      props: { pageCount: 10, defaultPage: 3 },
      query: { role: "navigation", name: "Pagination" },
      expected: { classes: ["mild-pagination", "mild-pagination--md"] },
      parts: [
        {
          query: { role: "button", name: "Page 3" },
          attributes: { "aria-current": "page" },
          classes: ["mild-pagination__item"],
        },
        { query: { role: "button", name: "Page 4" }, absentAttributes: ["aria-current"] },
        { query: { selector: ".mild-pagination__status" }, text: "Page 3 of 10" },
      ],
    },
    {
      name: "long ranges collapse into hidden ellipses",
      props: { pageCount: 20, defaultPage: 10 },
      query: { selector: ".mild-pagination__ellipsis" },
      expected: { attributes: { "aria-hidden": "true" }, text: "…" },
    },
    {
      name: "previous is disabled on the first page and next on the last",
      props: { pageCount: 5, defaultPage: 1 },
      query: { role: "button", name: "Previous page" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Next page" }, absentAttributes: ["disabled"] }],
    },
    {
      name: "cursor mode shows only previous and next",
      props: { mode: "cursor", hasPrevious: false, hasNext: true },
      query: { role: "button", name: "Previous page" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Next page" }, absentAttributes: ["disabled"] }],
    },
    {
      name: "loading marks the navigation busy and disables the buttons",
      props: { pageCount: 5, defaultPage: 2, loading: true },
      query: { role: "navigation", name: "Pagination" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "button", name: "Page 3" }, attributes: { disabled: "" } }],
    },
    {
      name: "size and label props apply",
      props: { pageCount: 3, size: "sm", label: "Results" },
      query: { role: "navigation", name: "Results" },
      expected: { classes: ["mild-pagination--sm"] },
    },
  ],
};
