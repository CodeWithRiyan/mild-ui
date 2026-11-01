// Shared cases for <Stepper />: progress through an ordered list of steps.
import type { ComponentCases } from "../types";

const steps = [{ label: "Account" }, { label: "Address" }, { label: "Review" }];

export const stepperCases: ComponentCases = {
  component: "Stepper",
  cases: [
    {
      name: "is a labelled ordered list with the current step marked",
      props: { steps, defaultStep: 1 },
      query: { role: "list", name: "Progress" },
      expected: { classes: ["mild-stepper__list"] },
      parts: [
        {
          query: { selector: ".mild-stepper" },
          classes: ["mild-stepper--md", "mild-stepper--horizontal"],
        },
        {
          query: { selector: ".mild-stepper__step--current" },
          attributes: { "aria-current": "step" },
        },
        {
          query: { selector: ".mild-stepper__step--complete" },
          absentAttributes: ["aria-current"],
        },
        {
          query: { selector: ".mild-stepper__step--upcoming" },
          absentAttributes: ["aria-current"],
        },
        {
          query: { selector: ".mild-stepper__step--current .mild-stepper__label" },
          text: "Address",
        },
      ],
    },
    {
      name: "announces the current step in a polite live region",
      props: { steps, defaultStep: 1 },
      query: { selector: ".mild-stepper__status" },
      expected: { attributes: { "aria-live": "polite" }, text: "Step 2 of 3: Address" },
    },
    {
      name: "orientation, size and label props apply",
      props: { steps, orientation: "vertical", size: "lg", label: "Checkout" },
      query: { role: "list", name: "Checkout" },
      expected: { classes: ["mild-stepper__list"] },
      parts: [
        {
          query: { selector: ".mild-stepper" },
          classes: ["mild-stepper--lg", "mild-stepper--vertical"],
        },
      ],
    },
    {
      name: "a step can describe itself and mark an error",
      props: {
        steps: [
          { label: "Account", description: "Your login" },
          { label: "Billing", error: true },
        ],
        defaultStep: 1,
      },
      query: { selector: ".mild-stepper__description" },
      expected: { text: "Your login" },
      parts: [{ query: { selector: ".mild-stepper__step--error" } }],
    },
    {
      name: "clickable steps are buttons and linear mode locks the ones ahead",
      props: { steps, defaultStep: 1, clickable: true, linear: true },
      query: { selector: ".mild-stepper__step--complete button" },
      expected: { classes: ["mild-stepper__trigger"], absentAttributes: ["disabled"] },
      parts: [
        {
          query: { selector: ".mild-stepper__step--upcoming button" },
          attributes: { disabled: "" },
        },
      ],
    },
    {
      name: "no steps shows the empty message",
      props: { steps: [], emptyMessage: "No steps yet" },
      query: { selector: ".mild-stepper__message" },
      expected: { text: "No steps yet" },
    },
    {
      name: "loading announces busy and replaces the steps",
      props: { steps, loading: true },
      query: { selector: ".mild-stepper" },
      expected: { attributes: { "aria-busy": "true" } },
      parts: [{ query: { role: "status" } }],
    },
    {
      name: "an error shows an alert",
      props: { steps, error: true, errorMessage: "Could not load the steps" },
      query: { role: "alert" },
      expected: { text: "Could not load the steps" },
    },
  ],
};
