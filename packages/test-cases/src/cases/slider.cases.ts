// Shared cases for <Slider />
import type { ComponentCases } from "../types";

export const sliderCases: ComponentCases = {
  component: "Slider",
  cases: [
    {
      name: "default is a horizontal slider from 0 to 100",
      props: { "aria-label": "Volume" },
      query: { role: "slider", name: "Volume" },
      expected: {
        attributes: {
          "aria-valuemin": "0",
          "aria-valuemax": "100",
          "aria-valuenow": "0",
          "aria-orientation": "horizontal",
          tabindex: "0",
        },
        absentAttributes: ["aria-disabled", "aria-invalid"],
      },
    },
    {
      name: "defaultValue, min and max set the value and the bounds",
      props: { "aria-label": "Volume", defaultValue: 30, min: 10, max: 50 },
      query: { role: "slider" },
      expected: {
        attributes: { "aria-valuenow": "30", "aria-valuemin": "10", "aria-valuemax": "50" },
      },
    },
    {
      name: "a value outside the range is clamped",
      props: { "aria-label": "Volume", defaultValue: 500 },
      query: { role: "slider" },
      expected: { attributes: { "aria-valuenow": "100" } },
    },
    {
      name: "disabled leaves the tab order",
      props: { "aria-label": "Volume", disabled: true },
      query: { role: "slider" },
      expected: { attributes: { "aria-disabled": "true", tabindex: "-1" } },
      parts: [{ query: { selector: ".mild-slider" }, attributes: { "data-disabled": "" } }],
    },
    {
      name: "invalid flags the thumb",
      props: { "aria-label": "Volume", invalid: true },
      query: { role: "slider" },
      expected: { attributes: { "aria-invalid": "true" } },
      parts: [{ query: { selector: ".mild-slider" }, attributes: { "data-invalid": "" } }],
    },
    {
      name: "vertical orientation",
      props: { "aria-label": "Volume", orientation: "vertical" },
      query: { role: "slider" },
      expected: { attributes: { "aria-orientation": "vertical" } },
      parts: [
        { query: { selector: ".mild-slider" }, attributes: { "data-orientation": "vertical" } },
      ],
    },
    {
      name: "size sm adds the size class",
      props: { "aria-label": "Volume", size: "sm" },
      query: { selector: ".mild-slider" },
      expected: { classes: ["mild-slider", "mild-slider--sm"] },
    },
    {
      name: "name submits the value through a hidden input",
      props: { "aria-label": "Volume", defaultValue: 20, name: "volume" },
      query: { selector: 'input[type="hidden"][name="volume"]' },
      expected: { attributes: { value: "20" } },
    },
  ],
};

export default sliderCases;
