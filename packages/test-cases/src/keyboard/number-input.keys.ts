// Keyboard contract of <NumberInput> (APG spinbutton): ArrowUp / ArrowDown change the value by one
// step, PageUp / PageDown by ten, Home / End go to min / max; the text follows, formatted.
import type { ComponentKeyboard } from "../types";

const field = { role: "spinbutton", name: "Quantity" };
const at = (value: string) => ({ ...field, value, attributes: { "aria-valuenow": value } });

export const numberInputKeys: ComponentKeyboard = {
  component: "NumberInput",
  scenarios: [
    {
      name: "arrows step by one, PageUp / PageDown by ten, Home / End to the bounds",
      props: { "aria-label": "Quantity", defaultValue: 5, min: 0, max: 20 },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: field, state: [at("5")] } },
        { key: "ArrowUp", expect: { state: [at("6")], lastCall: { onValueChange: 6 } } },
        { key: "ArrowDown", expect: { state: [at("5")] } },
        { key: "PageUp", expect: { state: [at("15")] } },
        { key: "PageDown", expect: { state: [at("5")] } },
        { key: "End", expect: { state: [at("20")], lastCall: { onValueChange: 20 } } },
        { key: "ArrowUp", expect: { state: [at("20")], calls: { onValueChange: 5 } } },
        { key: "Home", expect: { focus: field, state: [at("0")] } },
        { key: "ArrowDown", expect: { state: [at("0")] } },
      ],
    },
  ],
};

export default numberInputKeys;
