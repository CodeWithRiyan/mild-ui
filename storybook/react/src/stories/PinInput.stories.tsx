import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { PinInput, Text } from "@mild-ui/react";

const meta = {
  title: "Components/PinInput",
  component: PinInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A one-time code or PIN, one box per character. Typing fills a box and moves to the next, Backspace on an empty box goes back, and pasting (or a code autofilled from a text message: every box has `autocomplete="one-time-code"` and `inputmode="numeric"`) spreads the code over the boxes. Behaviour from `@mild-ui/primitives/pin-input`; keyboard contract: `packages/test-cases/src/keyboard/pin-input.keys.ts`.',
      },
    },
  },
  argTypes: {
    length: { control: "number" },
    type: { control: "radio", options: ["numeric", "alphanumeric"] },
    mask: { control: "boolean" },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
    onComplete: { action: "complete" },
  },
  args: { length: 4 },
} satisfies Meta<typeof PinInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function VerifyDemo() {
  const [code, setCode] = useState("");
  const [done, setDone] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3 items-start">
      <Text as="p">Enter the 6-digit code we sent you (try pasting 123456).</Text>
      <PinInput
        length={6}
        value={code}
        onValueChange={(next) => {
          setCode(next);
          setDone(null);
        }}
        onComplete={setDone}
      />
      <Text as="p" fontSize="sm" color="muted">
        {done ? `Complete: ${done}` : `Typed: ${code || "nothing yet"}`}
      </Text>
    </div>
  );
}

/** Six digits; the complete code is reported once. */
export const OneTimeCode = {
  name: "One-time code",
  render: () => <VerifyDemo />,
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3">
      <PinInput label="PIN" mask defaultValue="12" />
      <PinInput label="Recovery code" type="alphanumeric" length={5} size="sm" placeholder="·" />
      <PinInput label="Wrong code" invalid defaultValue="9999" />
      <PinInput label="Disabled" disabled defaultValue="42" />
    </div>
  ),
} satisfies Story;
