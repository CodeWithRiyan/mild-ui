import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Label, NumberInput, Text } from "@mild-ui/react";

const meta = {
  title: "Components/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A number field: `role="spinbutton"`, per the [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/). ArrowUp / ArrowDown change it by `step`, PageUp / PageDown by ten steps, Home / End go to `min` / `max`; the buttons step too. The text is read and written in `locale` with `@mild-ui/primitives/intl`: in id-ID, "1.500" is fifteen hundred. Behaviour from `@mild-ui/primitives/number-input`; keyboard contract: `packages/test-cases/src/keyboard/number-input.keys.ts`.',
      },
    },
  },
  argTypes: {
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    locale: { control: "select", options: ["en-US", "id-ID", "de-DE", "fr-FR"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Quantity", defaultValue: 1, min: 0, max: 99 },
} satisfies Meta<typeof NumberInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-48">
      <NumberInput {...args} />
    </div>
  ),
} satisfies Story;

function LocaleDemo() {
  const [value, setValue] = useState<number | null>(1500);
  return (
    <div className="flex flex-col gap-2 w-64">
      <Label htmlFor="amount-id">Jumlah (id-ID)</Label>
      <NumberInput
        id="amount-id"
        locale="id-ID"
        value={value}
        onValueChange={setValue}
        step={100}
      />
      <Text as="p" fontSize="sm" color="muted">
        Type 1.500 or 2,5: the value is {value === null ? "empty" : value}.
      </Text>
    </div>
  );
}

/** "1.500" is fifteen hundred in Indonesian. */
export const Locale = {
  render: () => <LocaleDemo />,
} satisfies Story;

export const Currency = {
  render: () => (
    <div className="w-56">
      <NumberInput
        aria-label="Price"
        defaultValue={1234.5}
        locale="de-DE"
        step={0.5}
        formatOptions={{ style: "currency", currency: "EUR" }}
      />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3 w-48">
      <NumberInput aria-label="Small" size="sm" defaultValue={2} />
      <NumberInput aria-label="Invalid" invalid defaultValue={120} />
      <NumberInput aria-label="Disabled" disabled defaultValue={5} />
      <NumberInput aria-label="Read-only" readOnly hideStepper defaultValue={8} />
    </div>
  ),
} satisfies Story;
