// Shared cases for <Portal /> (rendered around <div role="note" aria-label="Portal content">)
import type { ComponentCases } from "../types";

export const portalCases: ComponentCases = {
  component: "Portal",
  cases: [
    {
      name: "renders its children into document.body, outside the render container",
      props: {},
      children: "Moved to the body",
      query: { role: "note", name: "Portal content" },
      expected: { text: "Moved to the body" },
    },
    {
      name: "disabled renders the children in place",
      props: { disabled: true },
      children: "Rendered in place",
      // No query: the first element of the render container must be the note itself.
      expected: { attributes: { role: "note" }, text: "Rendered in place" },
    },
  ],
};

export default portalCases;
