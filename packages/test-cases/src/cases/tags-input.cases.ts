// Shared cases for <TagsInput /> (a text input that turns what is typed into removable tags;
// `aria-label` goes to the input)
import type { ComponentCases } from "../types";

export const tagsInputCases: ComponentCases = {
  component: "TagsInput",
  cases: [
    {
      name: "default: a text input in a field, and a polite status for messages",
      props: { "aria-label": "Skills" },
      query: { role: "textbox", name: "Skills" },
      expected: { classes: ["mild-tags-input__input"], attributes: { autocomplete: "off" } },
      parts: [
        { query: { selector: ".mild-tags-input" }, classes: ["mild-tags-input--md"] },
        {
          query: { selector: ".mild-tags-input__message" },
          attributes: { role: "status", "aria-live": "polite" },
          text: "",
        },
      ],
    },
    {
      name: "the tags are a list, each with its remove button",
      props: { "aria-label": "Skills", defaultValue: ["react", "vue"] },
      query: { role: "textbox", name: "Skills" },
      parts: [
        { query: { role: "list", name: "Skills" }, classes: ["mild-tags-input__tags"] },
        { query: { role: "button", name: "Remove react" } },
        { query: { role: "button", name: "Remove vue" } },
      ],
    },
    {
      name: "disabled and invalid",
      props: { "aria-label": "Skills", defaultValue: ["react"], disabled: true, invalid: true },
      query: { role: "textbox", name: "Skills" },
      expected: { attributes: { disabled: "", "aria-invalid": "true" } },
      parts: [
        {
          query: { selector: ".mild-tags-input" },
          attributes: { "data-disabled": "", "data-invalid": "" },
        },
        { query: { selector: ".mild-tag__close" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default tagsInputCases;
