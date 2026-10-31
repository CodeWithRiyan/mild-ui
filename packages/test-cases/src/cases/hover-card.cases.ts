// Shared cases for <HoverCard /> (wrapping a link labelled "@mild"; the card reads "Card body")
import type { ComponentCases } from "../types";

export const hoverCardCases: ComponentCases = {
  component: "HoverCard",
  cases: [
    {
      name: "closed: no card and no description on the trigger",
      props: {},
      query: { role: "link", name: "@mild" },
      expected: { absentAttributes: ["aria-describedby"] },
    },
    {
      name: "open: renders the card and describes the trigger with it",
      props: { defaultOpen: true, label: "Profile" },
      query: { selector: ".mild-hover-card" },
      expected: {
        classes: ["mild-hover-card", "mild-hover-card--md"],
        attributes: { "aria-label": "Profile", "data-state": "open" },
        text: "Card body",
      },
    },
    {
      name: "size and className map onto the card",
      props: { defaultOpen: true, size: "sm", className: "custom-card" },
      query: { selector: ".mild-hover-card" },
      expected: { classes: ["mild-hover-card--sm", "custom-card"] },
    },
    {
      name: "disabled renders only the trigger",
      props: { defaultOpen: true, disabled: true },
      query: { role: "link", name: "@mild" },
      expected: { absentAttributes: ["aria-describedby"] },
    },
  ],
};

export default hoverCardCases;
