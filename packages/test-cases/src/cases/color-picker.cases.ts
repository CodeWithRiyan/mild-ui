// Shared cases for <ColorPicker /> (named "Colour")
import type { ComponentCases } from "../types";

export const colorPickerCases: ComponentCases = {
  component: "ColorPicker",
  cases: [
    {
      name: "closed: a trigger that names the colour and announces a dialog",
      props: {},
      query: { role: "button", name: "Colour, #000000" },
      expected: {
        classes: ["mild-color-picker__trigger", "mild-color-picker__trigger--md"],
        attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        absentAttributes: ["aria-controls", "data-invalid"],
        text: "#000000",
      },
    },
    {
      name: "defaultValue is normalized to lowercase #rrggbb",
      props: { defaultValue: "#F80" },
      query: { role: "button", name: "Colour, #ff8800" },
      expected: { text: "#ff8800" },
    },
    {
      name: "open: a dialog with hue, saturation, brightness and hex controls",
      props: { defaultOpen: true, defaultValue: "#ff0000" },
      query: { role: "dialog", name: "Colour" },
      expected: { classes: ["mild-color-picker__panel"] },
      parts: [
        { query: { role: "slider", name: "Hue" }, attributes: { max: "360", type: "range" } },
        { query: { role: "slider", name: "Saturation" }, attributes: { max: "100" } },
        { query: { role: "slider", name: "Brightness" }, attributes: { max: "100" } },
        { query: { role: "textbox", name: "Hex colour" }, attributes: { type: "text" } },
      ],
    },
    {
      name: "swatches are toggle buttons, the current one pressed",
      props: { defaultOpen: true, defaultValue: "#ff0000", swatches: ["#ff0000", "#00ff00"] },
      query: { role: "button", name: "#ff0000" },
      expected: { attributes: { "aria-pressed": "true" } },
      parts: [
        { query: { role: "button", name: "#00ff00" }, attributes: { "aria-pressed": "false" } },
      ],
    },
    {
      name: "size, invalid and disabled map onto the trigger",
      props: { size: "sm", invalid: true, disabled: true },
      query: { role: "button", name: "Colour, #000000" },
      expected: {
        classes: ["mild-color-picker__trigger--sm", "mild-color-picker__trigger--error"],
        attributes: { disabled: "", "data-invalid": "" },
      },
    },
  ],
};

export default colorPickerCases;
