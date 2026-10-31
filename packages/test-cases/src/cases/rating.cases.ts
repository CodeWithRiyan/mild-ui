// Shared cases for <Rating />
import type { ComponentCases } from "../types";

export const ratingCases: ComponentCases = {
  component: "Rating",
  cases: [
    {
      name: "default is an empty radio group of five stars",
      props: { "aria-label": "Rating" },
      query: { role: "radiogroup", name: "Rating" },
      parts: [
        {
          query: { role: "radio", name: "1 star" },
          attributes: { "aria-checked": "false", tabindex: "0" },
          absentAttributes: ["data-filled"],
        },
        {
          query: { role: "radio", name: "5 stars" },
          attributes: { "aria-checked": "false", tabindex: "-1" },
        },
      ],
    },
    {
      name: "defaultValue checks one star and fills the ones up to it",
      props: { "aria-label": "Rating", defaultValue: 3 },
      query: { role: "radio", name: "3 stars" },
      expected: { attributes: { "aria-checked": "true", tabindex: "0", "data-filled": "" } },
      parts: [
        {
          query: { role: "radio", name: "2 stars" },
          attributes: { "aria-checked": "false", "data-filled": "", tabindex: "-1" },
        },
        { query: { role: "radio", name: "4 stars" }, absentAttributes: ["data-filled"] },
      ],
    },
    {
      name: "count sets the number of stars",
      props: { "aria-label": "Rating", count: 3 },
      query: { role: "radio", name: "3 stars" },
      expected: { attributes: { "aria-checked": "false" } },
    },
    {
      name: "readOnly is a single image with the value spoken",
      props: { defaultValue: 4, readOnly: true },
      query: { role: "img", name: "4 out of 5 stars" },
      expected: { attributes: { "data-readonly": "" } },
    },
    {
      name: "disabled stars are not focusable",
      props: { "aria-label": "Rating", disabled: true, defaultValue: 2 },
      query: { role: "radio", name: "2 stars" },
      expected: { attributes: { "aria-disabled": "true", tabindex: "-1" } },
      parts: [{ query: { role: "radiogroup" }, attributes: { "data-disabled": "" } }],
    },
    {
      name: "invalid flags the group",
      props: { "aria-label": "Rating", invalid: true },
      query: { role: "radiogroup" },
      expected: { attributes: { "aria-invalid": "true" } },
    },
    {
      name: "size lg adds the size class",
      props: { "aria-label": "Rating", size: "lg" },
      query: { role: "radiogroup" },
      expected: { classes: ["mild-rating", "mild-rating--lg"] },
    },
    {
      name: "name submits the value through a hidden input",
      props: { "aria-label": "Rating", defaultValue: 4, name: "stars" },
      query: { selector: 'input[type="hidden"][name="stars"]' },
      expected: { attributes: { value: "4" } },
    },
  ],
};

export default ratingCases;
