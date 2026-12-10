// Shared cases for <PinInput />
import type { ComponentCases } from "../types";

export const pinInputCases: ComponentCases = {
  component: "PinInput",
  cases: [
    {
      name: "default: a group of four boxes for a one-time code",
      props: {},
      query: { role: "group", name: "Verification code" },
      expected: { classes: ["mild-pin-input", "mild-pin-input--md"] },
      parts: [
        {
          query: { role: "textbox", name: "Digit 1 of 4" },
          classes: ["mild-pin-input__field"],
          attributes: { autocomplete: "one-time-code", inputmode: "numeric" },
        },
        { query: { role: "textbox", name: "Digit 4 of 4" } },
      ],
    },
    {
      name: "length sets the number of boxes",
      props: { length: 6, label: "Code" },
      query: { role: "group", name: "Code" },
      parts: [{ query: { role: "textbox", name: "Digit 6 of 6" } }],
    },
    {
      name: "letters and digits",
      props: { type: "alphanumeric" },
      query: { role: "textbox", name: "Character 1 of 4" },
      expected: { attributes: { inputmode: "text" } },
    },
    {
      name: "mask hides the characters",
      props: { mask: true },
      query: { selector: ".mild-pin-input__field" },
      expected: { attributes: { type: "password", autocomplete: "one-time-code" } },
    },
  ],
};

export default pinInputCases;
