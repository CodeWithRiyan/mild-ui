// Keyboard contract of <ColorPicker>: the 2D slider (ArrowLeft / ArrowRight the saturation,
// ArrowUp / ArrowDown the brightness), then the hue slider, then the hex field.
import type { ComponentKeyboard } from "../types";

const area = { role: "slider", name: "Saturation and brightness" };
const hue = { role: "slider", name: "Hue" };
const hex = { role: "textbox", name: "Hex color" };

export const colorPickerKeys: ComponentKeyboard = {
  component: "ColorPicker",
  scenarios: [
    {
      name: "every control works by keyboard",
      props: { defaultValue: "#3366cc" },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: area } },
        {
          key: "ArrowRight",
          expect: {
            state: [
              { ...area, attributes: { "aria-valuetext": "Saturation 76%, Brightness 80%" } },
            ],
            lastCall: { onValueChange: "#3165cc" },
          },
        },
        {
          key: "ArrowUp",
          expect: {
            state: [
              { ...area, attributes: { "aria-valuetext": "Saturation 76%, Brightness 81%" } },
            ],
            lastCall: { onValueChange: "#3266cf" },
          },
        },
        { key: "Tab", expect: { focus: hue } },
        {
          key: "ArrowRight",
          expect: {
            state: [
              { ...hue, attributes: { "aria-valuenow": "221" } },
              { ...hex, value: "#3263cf" },
            ],
            lastCall: { onValueChange: "#3263cf" },
          },
        },
        { key: "Tab", expect: { focus: hex } },
      ],
    },
  ],
};

export default colorPickerKeys;
