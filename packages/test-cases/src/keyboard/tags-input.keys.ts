// Keyboard contract of <TagsInput>: Enter or a comma adds the typed tag and empties the input,
// Backspace in the empty input removes the last tag (in a non-empty input it deletes a letter);
// a tag already there is not added again, and the status says so.
import type { ComponentKeyboard } from "../types";

const input = { role: "textbox", name: "Skills" };

export const tagsInputKeys: ComponentKeyboard = {
  component: "TagsInput",
  scenarios: [
    {
      name: "a comma and Enter add, Backspace in the empty input removes the last",
      props: { "aria-label": "Skills", defaultValue: ["react"] },
      handlers: ["onValueChange"],
      steps: [
        { key: "g", from: input, expect: { state: [{ ...input, value: "g" }] } },
        { key: "o", expect: { state: [{ ...input, value: "go" }] } },
        {
          key: ",",
          expect: {
            focus: input,
            state: [
              { ...input, value: "" },
              { role: "button", name: "Remove go" },
            ],
            lastCall: { onValueChange: ["react", "go"] },
          },
        },
        { key: "j", expect: { state: [{ ...input, value: "j" }] } },
        { key: "s", expect: { state: [{ ...input, value: "js" }] } },
        {
          key: "Enter",
          expect: {
            state: [{ ...input, value: "" }],
            lastCall: { onValueChange: ["react", "go", "js"] },
          },
        },
        {
          key: "Backspace",
          expect: { focus: input, lastCall: { onValueChange: ["react", "go"] } },
        },
        { key: "x", expect: { state: [{ ...input, value: "x" }] } },
        {
          key: "Backspace",
          expect: { state: [{ ...input, value: "" }], calls: { onValueChange: 3 } },
        },
        { key: "g", expect: { state: [{ ...input, value: "g" }] } },
        { key: "o", expect: { state: [{ ...input, value: "go" }] } },
        {
          key: "Enter",
          expect: {
            state: [
              { ...input, value: "" },
              { selector: ".mild-tags-input__message", text: '"go" is already added.' },
            ],
            calls: { onValueChange: 3 },
          },
        },
      ],
    },
  ],
};

export default tagsInputKeys;
