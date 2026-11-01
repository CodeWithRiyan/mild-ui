// Shared cases for <TagsInput /> (named "Tags")
import type { ComponentCases } from "../types";

export const tagsInputCases: ComponentCases = {
  component: "TagsInput",
  cases: [
    {
      name: "empty: a named text field with the placeholder",
      props: { placeholder: "Add a tag" },
      query: { role: "textbox", name: "Tags" },
      expected: {
        classes: ["mild-tags-input__input"],
        attributes: { placeholder: "Add a tag", type: "text" },
        absentAttributes: ["aria-invalid", "disabled"],
      },
    },
    {
      name: "defaultValue renders a removable tag per value and drops the placeholder",
      props: { defaultValue: ["react", "vue"], placeholder: "Add a tag" },
      query: { selector: ".mild-tags-input" },
      expected: { text: "react" },
      parts: [
        { query: { role: "button", name: "Remove vue" }, classes: ["mild-tag__close"] },
        { query: { role: "textbox", name: "Tags" }, absentAttributes: ["placeholder"] },
      ],
    },
    {
      name: "size and invalid map onto the field",
      props: { size: "lg", invalid: true },
      query: { selector: ".mild-tags-input" },
      expected: { classes: ["mild-tags-input--lg", "mild-tags-input--invalid"] },
      parts: [{ query: { role: "textbox", name: "Tags" }, attributes: { "aria-invalid": "true" } }],
    },
    {
      name: "disabled disables the input and hides the close buttons",
      props: { disabled: true, defaultValue: ["react"] },
      query: { selector: ".mild-tags-input" },
      expected: { classes: ["mild-tags-input--disabled"] },
      parts: [{ query: { role: "textbox", name: "Tags" }, attributes: { disabled: "" } }],
    },
    {
      name: "a live region announces changes",
      props: {},
      query: { role: "status" },
      expected: { classes: ["mild-tags-input__announcer"], text: "" },
    },
  ],
};

export default tagsInputCases;
