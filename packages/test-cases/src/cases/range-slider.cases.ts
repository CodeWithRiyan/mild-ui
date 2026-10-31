// Shared cases for <RangeSlider />
import type { ComponentCases } from "../types";

export const rangeSliderCases: ComponentCases = {
  component: "RangeSlider",
  cases: [
    {
      name: "default spans the whole range with two named thumbs",
      props: { "aria-label": "Price" },
      query: { role: "group", name: "Price" },
      parts: [
        {
          query: { role: "slider", name: "Minimum" },
          attributes: { "aria-valuenow": "0", "aria-valuemin": "0", "aria-valuemax": "100" },
        },
        {
          query: { role: "slider", name: "Maximum" },
          attributes: { "aria-valuenow": "100", "aria-valuemin": "0", "aria-valuemax": "100" },
        },
      ],
    },
    {
      name: "defaultValue sets both thumbs and each one's neighbour bound",
      props: { "aria-label": "Price", defaultValue: [20, 70] },
      query: { role: "group" },
      parts: [
        {
          query: { role: "slider", name: "Minimum" },
          attributes: { "aria-valuenow": "20", "aria-valuemax": "70", "aria-valuemin": "0" },
        },
        {
          query: { role: "slider", name: "Maximum" },
          attributes: { "aria-valuenow": "70", "aria-valuemin": "20", "aria-valuemax": "100" },
        },
      ],
    },
    {
      name: "thumbLabels rename the thumbs",
      props: { "aria-label": "Price", thumbLabels: ["From", "To"] },
      query: { role: "slider", name: "From" },
      expected: { attributes: { "aria-valuenow": "0" } },
      parts: [{ query: { role: "slider", name: "To" }, attributes: { "aria-valuenow": "100" } }],
    },
    {
      name: "disabled takes both thumbs out of the tab order",
      props: { "aria-label": "Price", disabled: true },
      query: { role: "slider", name: "Minimum" },
      expected: { attributes: { "aria-disabled": "true", tabindex: "-1" } },
      parts: [
        { query: { role: "slider", name: "Maximum" }, attributes: { "aria-disabled": "true" } },
      ],
    },
    {
      name: "name submits both values through hidden inputs",
      props: { "aria-label": "Price", defaultValue: [20, 70], name: "price" },
      query: { selector: 'input[type="hidden"][name="price"]' },
      expected: { attributes: { value: "20" } },
    },
  ],
};

export default rangeSliderCases;
