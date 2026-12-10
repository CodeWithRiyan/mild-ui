// Keyboard contract of <InputGroup>: addons and decorative elements are not tab stops; the
// input is. Rendered with an input whose placeholder is "site".
import type { ComponentKeyboard } from "../types";

export const inputGroupKeys: ComponentKeyboard = {
  component: "InputGroup",
  scenarios: [
    {
      name: "Tab goes straight to the input, past the addons",
      props: { parts: ["left-addon", "left-element", "right-element", "right-addon"] },
      steps: [
        { key: "Tab", from: "start", expect: { focus: { selector: "input" } } },
        { key: "x", expect: { state: [{ selector: "input", value: "x" }] } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default inputGroupKeys;
