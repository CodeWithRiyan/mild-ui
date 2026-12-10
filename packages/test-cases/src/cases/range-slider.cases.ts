// Shared cases for <RangeSlider /> (`aria-label` names the group; the thumbs are "Minimum" and
// "Maximum" unless `thumbLabels` says otherwise)
import type { ComponentCases } from "../types";

export const rangeSliderCases: ComponentCases = {
  component: "RangeSlider",
  cases: [
    {
      name: "default: a group of two thumbs at the ends",
      props: { "aria-label": "Price" },
      query: { role: "group", name: "Price" },
      expected: { classes: ["mild-slider", "mild-range-slider"] },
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
      name: "each thumb is bounded by the other",
      props: { "aria-label": "Price", defaultValue: [20, 80] },
      query: { role: "slider", name: "Minimum" },
      expected: { attributes: { "aria-valuenow": "20", "aria-valuemax": "80" } },
      parts: [
        {
          query: { role: "slider", name: "Maximum" },
          attributes: { "aria-valuenow": "80", "aria-valuemin": "20" },
        },
      ],
    },
    {
      name: "thumb labels",
      props: { "aria-label": "Hours", thumbLabels: ["Opens", "Closes"] },
      query: { role: "slider", name: "Opens" },
      parts: [{ query: { role: "slider", name: "Closes" } }],
    },
  ],
};

export default rangeSliderCases;
