import type { Meta, StoryObj } from "@storybook/vue3";
import { Stepper } from "@mild-ui/vue";

const steps = [
  { label: "Account", description: "Your login" },
  { label: "Address" },
  { label: "Payment" },
  { label: "Review" },
];

const meta: Meta = {
  title: "Navigation/Stepper",
  component: Stepper as unknown as Meta["component"],
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'Progress through an ordered list of steps. The current step carries `aria-current="step"`, each step names its state in text, and a polite live region announces the current step. `clickable` turns reachable steps into buttons; `linear` limits them to the steps already done. Step logic lives in `@mild-ui/primitives/stepper`.',
      },
    },
  },
  argTypes: { size: { control: "radio", options: ["sm", "md", "lg"] } },
  args: { steps, defaultStep: 1 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj;

const render: Story["render"] = (args) => ({
  components: { Stepper },
  setup: () => ({ args }),
  template: '<Stepper v-bind="args" />',
});

export const Default: Story = { render };

export const Vertical: Story = { render, args: { orientation: "vertical" } };

export const Clickable: Story = { render, args: { clickable: true } };

export const Linear: Story = { render, args: { clickable: true, linear: true, defaultStep: 2 } };

export const WithError: Story = {
  render,
  args: {
    steps: [
      { label: "Account" },
      { label: "Payment", error: true, description: "Card declined" },
      { label: "Review" },
    ],
    defaultStep: 1,
  },
};

export const Empty: Story = { render, args: { steps: [], emptyMessage: "No steps yet" } };

export const Loading: Story = { render, args: { loading: true } };

export const Error: Story = { render, args: { error: true, onRetry: () => undefined } };
