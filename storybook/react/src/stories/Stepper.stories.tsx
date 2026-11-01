import type { Meta, StoryObj } from "@storybook/react";
import { Stepper } from "@mild-ui/react";

const steps = [
  { label: "Account", description: "Your login" },
  { label: "Address" },
  { label: "Payment" },
  { label: "Review" },
];

const meta = {
  title: "Navigation/Stepper",
  component: Stepper,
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
  args: { steps, defaultStep: 1 },
} satisfies Meta<typeof Stepper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Vertical = { args: { orientation: "vertical" } } satisfies Story;

export const Clickable = { args: { clickable: true } } satisfies Story;

export const Linear = { args: { clickable: true, linear: true, defaultStep: 2 } } satisfies Story;

export const WithError = {
  args: {
    steps: [
      { label: "Account" },
      { label: "Payment", error: true, description: "Card declined" },
      { label: "Review" },
    ],
    defaultStep: 1,
  },
} satisfies Story;

export const Empty = { args: { steps: [], emptyMessage: "No steps yet" } } satisfies Story;

export const Loading = { args: { loading: true } } satisfies Story;

export const Error = { args: { error: true, onRetry: () => undefined } } satisfies Story;
