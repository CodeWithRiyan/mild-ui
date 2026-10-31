import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { NumberInput } from "@mild-ui/react";

const meta = {
  title: "Components/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A locale-aware number field: it rejects non-numeric typing, steps with the arrow keys and shows the value formatted for `locale` (`1,234.5` in en-US, `1.234,5` in id-ID). Behaviour comes from `@mild-ui/primitives/number-input`, text handling from `@mild-ui/primitives/i18n`. Pattern: [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/); keyboard tests: `packages/react/src/components/NumberInput/NumberInput.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    showControls: { control: "boolean" },
    allowDecimal: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Quantity", defaultValue: 1234.5 },
  decorators: [
    (Story) => (
      <div style={{ width: "14rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const English = { args: { locale: "en-US", defaultValue: 1234567.89 } } satisfies Story;

export const Indonesian = { args: { locale: "id-ID", defaultValue: 1234567.89 } } satisfies Story;

export const Currency = {
  args: {
    "aria-label": "Price",
    locale: "id-ID",
    defaultValue: 150000,
    formatOptions: { style: "currency", currency: "IDR", maximumFractionDigits: 0 },
    allowDecimal: false,
    step: 5000,
  },
} satisfies Story;

export const Bounded = { args: { min: 0, max: 10, defaultValue: 5 } } satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-3">
      <NumberInput aria-label="Small" size="sm" defaultValue={1} />
      <NumberInput aria-label="Medium" size="md" defaultValue={2} />
      <NumberInput aria-label="Large" size="lg" defaultValue={3} />
    </div>
  ),
} satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<number | null>(3);
  return (
    <div className="flex flex-col gap-2">
      <NumberInput aria-label="Seats" value={value} onValueChange={setValue} min={1} max={9} />
      <output className="text-sm">Value: {value ?? "empty"}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Nothing entered yet. */
export const Empty = {
  args: { defaultValue: null, placeholder: "0", "aria-label": "Quantity" },
} satisfies Story;

/** The value is on its way: the field is disabled and marked busy. */
export const Loading = {
  args: { disabled: true, "aria-busy": true, defaultValue: null, placeholder: "..." },
} satisfies Story;

/** The value is not acceptable: the field is flagged invalid and the message is linked. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <NumberInput
        aria-label="Quantity"
        invalid
        defaultValue={0}
        min={1}
        aria-describedby="quantity-error"
      />
      <p id="quantity-error" className="text-sm" role="alert">
        Enter at least 1.
      </p>
    </div>
  ),
} satisfies Story;
