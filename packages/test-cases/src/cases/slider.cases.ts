// Shared cases for <Slider /> (`aria-label` goes to the thumb)
import type { ComponentCases } from "../types";

const thumb = { role: "slider", name: "Volume" };

export const sliderCases: ComponentCases = {
  component: "Slider",
  cases: [
    {
      name: "default: one thumb at 0 of 0-100, a tab stop",
      props: { "aria-label": "Volume" },
      query: thumb,
      expected: {
        classes: ["mild-slider__thumb"],
        attributes: {
          tabindex: "0",
          "aria-valuenow": "0",
          "aria-valuemin": "0",
          "aria-valuemax": "100",
          "aria-valuetext": "0",
          "aria-orientation": "horizontal",
        },
      },
      parts: [
        {
          query: { selector: ".mild-slider" },
          classes: ["mild-slider--md"],
          attributes: { "data-orientation": "horizontal" },
        },
        { query: { selector: ".mild-slider__range" } },
      ],
    },
    {
      name: "value, min, max and step",
      props: { "aria-label": "Volume", defaultValue: 30, min: 10, max: 50, step: 5 },
      query: thumb,
      expected: {
        attributes: { "aria-valuenow": "30", "aria-valuemin": "10", "aria-valuemax": "50" },
      },
    },
    {
      name: "vertical, large",
      props: { "aria-label": "Volume", orientation: "vertical", size: "lg" },
      query: thumb,
      expected: { attributes: { "aria-orientation": "vertical" } },
      parts: [
        {
          query: { selector: ".mild-slider" },
          classes: ["mild-slider--lg"],
          attributes: { "data-orientation": "vertical" },
        },
      ],
    },
    {
      name: "disabled: out of the tab order",
      props: { "aria-label": "Volume", disabled: true },
      query: { selector: "[role='slider']" },
      expected: { attributes: { tabindex: "-1", "aria-disabled": "true" } },
      parts: [{ query: { selector: ".mild-slider" }, attributes: { "data-disabled": "" } }],
    },
  ],
};

export default sliderCases;
