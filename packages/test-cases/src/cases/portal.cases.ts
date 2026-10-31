// Shared cases for <Portal />. The runner renders a `<span class="portal-child">` as its child.
import type { ComponentCases } from "../types";

export const portalCases: ComponentCases = {
  component: "Portal",
  cases: [
    {
      name: "mounts children in the document body",
      props: {},
      children: "Layered content",
      query: { selector: ".portal-child" },
      expected: { text: "Layered content" },
    },
    {
      name: "a selector that matches nothing falls back to the body",
      props: { container: "#does-not-exist" },
      children: "Fallback content",
      query: { selector: ".portal-child" },
      expected: { text: "Fallback content" },
    },
    {
      name: "disabled renders the children in place",
      props: { disabled: true },
      children: "In place",
      query: { selector: ".portal-child" },
      expected: { text: "In place" },
    },
  ],
};

export default portalCases;
