import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { PinInput } from "@mild-ui/react";

const meta = {
  title: "Components/PinInput",
  component: PinInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A one-time-code field with one cell per character, driven by `@mild-ui/primitives/pin-input`. Typing advances, Backspace steps back, a pasted or autofilled code is spread over the cells, and every cell has `autocomplete="one-time-code"`. Keyboard tests: `packages/react/src/components/PinInput/PinInput.keyboard.test.tsx`.',
      },
    },
  },
  argTypes: {
    length: { control: "number" },
    type: { control: "radio", options: ["numeric", "alphanumeric"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    mask: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
    onComplete: { action: "complete" },
  },
  args: { "aria-label": "Verification code", length: 6 },
} satisfies Meta<typeof PinInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const FourDigits = { args: { length: 4, defaultValue: "12" } } satisfies Story;

export const Alphanumeric = {
  args: { type: "alphanumeric", defaultValue: "A1b2" },
} satisfies Story;

export const Masked = { args: { mask: true, defaultValue: "1234" } } satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-3">
      <PinInput aria-label="Small" size="sm" length={4} />
      <PinInput aria-label="Medium" size="md" length={4} />
      <PinInput aria-label="Large" size="lg" length={4} />
    </div>
  ),
} satisfies Story;

export const Disabled = { args: { disabled: true, defaultValue: "1234" } } satisfies Story;

function ControlledDemo() {
  const [code, setCode] = useState("");
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <PinInput
        aria-label="Verification code"
        length={4}
        value={code}
        onValueChange={(next) => {
          setCode(next);
          setDone(false);
        }}
        onComplete={() => setDone(true)}
      />
      <output className="text-sm">
        {done ? `Code ${code} entered` : "Enter the 4-digit code"}
      </output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Nothing entered yet; the placeholder hints at the length. */
export const Empty = { args: { placeholder: "-", defaultValue: "" } } satisfies Story;

/** The code is being checked: the cells are disabled and marked busy. */
export const Loading = {
  args: { disabled: true, "aria-busy": true, defaultValue: "123456" },
} satisfies Story;

/** The code was rejected: the cells are flagged invalid and the message is linked. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <PinInput
        aria-label="Verification code"
        invalid
        defaultValue="123456"
        aria-describedby="pin-error"
      />
      <p id="pin-error" className="text-sm" role="alert">
        That code is not right. Try again.
      </p>
    </div>
  ),
} satisfies Story;
