// Keyboard contract of <Slider> (APG slider): ArrowRight / ArrowUp add one step, ArrowLeft /
// ArrowDown remove one, PageUp / PageDown move ten steps, Home / End go to the ends.
import type { ComponentKeyboard } from "../types";

const thumb = { role: "slider", name: "Volume" };
const at = (value: string) => ({ ...thumb, attributes: { "aria-valuenow": value } });

export const sliderKeys: ComponentKeyboard = {
  component: "Slider",
  scenarios: [
    {
      name: "arrows move one step, PageUp / PageDown ten, Home / End to the ends",
      props: { "aria-label": "Volume", defaultValue: 50 },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: thumb, state: [at("50")] } },
        { key: "ArrowRight", expect: { state: [at("51")], lastCall: { onValueChange: 51 } } },
        { key: "ArrowUp", expect: { state: [at("52")] } },
        { key: "ArrowLeft", expect: { state: [at("51")] } },
        { key: "ArrowDown", expect: { state: [at("50")] } },
        { key: "PageUp", expect: { state: [at("60")] } },
        { key: "PageDown", expect: { state: [at("50")] } },
        { key: "End", expect: { state: [at("100")], lastCall: { onValueChange: 100 } } },
        { key: "ArrowRight", expect: { state: [at("100")], calls: { onValueChange: 7 } } },
        { key: "Home", expect: { focus: thumb, state: [at("0")] } },
      ],
    },
  ],
};

export default sliderKeys;
