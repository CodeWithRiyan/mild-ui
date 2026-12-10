// Shared cases for <Rating />
import type { ComponentCases } from "../types";

export const ratingCases: ComponentCases = {
  component: "Rating",
  cases: [
    {
      name: "default: a radio group of five stars, none checked",
      props: {},
      query: { role: "radiogroup", name: "Rating" },
      expected: { classes: ["mild-rating", "mild-rating--md"] },
      parts: [
        {
          query: { role: "radio", name: "1 star" },
          classes: ["mild-rating__star"],
          attributes: { "aria-checked": "false", tabindex: "0" },
        },
        { query: { role: "radio", name: "5 stars" }, attributes: { tabindex: "-1" } },
      ],
    },
    {
      name: "a value checks its star and fills the ones before",
      props: { defaultValue: 3 },
      query: { role: "radio", name: "3 stars" },
      expected: { attributes: { "aria-checked": "true", tabindex: "0", "data-filled": "" } },
      parts: [
        { query: { role: "radio", name: "1 star" }, attributes: { "data-filled": "" } },
        {
          query: { role: "radio", name: "4 stars" },
          attributes: { "aria-checked": "false" },
          absentAttributes: ["data-filled"],
        },
      ],
    },
    {
      name: "max sets the number of stars; label names the group",
      props: { max: 10, label: "Score" },
      query: { role: "radiogroup", name: "Score" },
      parts: [{ query: { role: "radio", name: "10 stars" } }],
    },
    {
      name: "read-only: an image of the stars, not a control",
      props: { defaultValue: 3, readOnly: true },
      query: { role: "img", name: "Rated 3 out of 5" },
      expected: { classes: ["mild-rating", "mild-rating--readonly"] },
    },
  ],
};

export default ratingCases;
