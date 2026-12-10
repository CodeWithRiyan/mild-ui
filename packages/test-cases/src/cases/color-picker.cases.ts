// Shared cases for <ColorPicker /> (a 2D slider for saturation and brightness, a hue slider and
// a hex field, in a group)
import type { ComponentCases } from "../types";

export const colorPickerCases: ComponentCases = {
  component: "ColorPicker",
  cases: [
    {
      name: "default: every control for the colour #3366cc",
      props: { defaultValue: "#3366cc" },
      query: { role: "group", name: "Color" },
      expected: { classes: ["mild-color-picker"] },
      parts: [
        {
          query: { role: "slider", name: "Saturation and brightness" },
          classes: ["mild-color-picker__area"],
          attributes: {
            "aria-roledescription": "2D slider",
            "aria-valuenow": "75",
            "aria-valuetext": "Saturation 75%, Brightness 80%",
            tabindex: "0",
          },
        },
        {
          query: { role: "slider", name: "Hue" },
          attributes: { "aria-valuenow": "220", "aria-valuemax": "360" },
        },
        {
          query: { role: "textbox", name: "Hex color" },
          classes: ["mild-color-picker__hex"],
          value: "#3366cc",
        },
      ],
    },
    {
      name: "a label of your own, disabled",
      props: { defaultValue: "#ff0000", label: "Brand color", disabled: true },
      query: { role: "group", name: "Brand color" },
      expected: { attributes: { "data-disabled": "" } },
      parts: [
        {
          query: { role: "slider", name: "Saturation and brightness" },
          attributes: { "aria-disabled": "true", tabindex: "-1" },
        },
        { query: { role: "textbox", name: "Hex color" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default colorPickerCases;
