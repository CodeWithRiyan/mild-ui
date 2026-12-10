// Shared cases for <HoverCard /> (a link "@ada" previewing a profile card)
import type { ComponentCases } from "../types";

const link = { role: "link", name: "@ada" };

export const hoverCardCases: ComponentCases = {
  component: "HoverCard",
  cases: [
    {
      name: "closed: the link is left as it is (the card is supplementary)",
      props: {},
      query: link,
      expected: {
        attributes: { href: "/people/ada" },
        absentAttributes: ["aria-describedby", "aria-haspopup", "aria-expanded"],
      },
    },
    {
      name: "open: the card shows next to the link",
      props: { defaultOpen: true },
      query: { selector: ".mild-hover-card" },
      expected: { attributes: { "data-state": "open" }, text: "Ada Lovelace Mathematician" },
    },
    {
      name: "arrow renders a decorative arrow in the card",
      props: { defaultOpen: true, arrow: true },
      query: { selector: ".mild-hover-card__arrow" },
      expected: { attributes: { "aria-hidden": "true" } },
    },
  ],
};

export default hoverCardCases;
