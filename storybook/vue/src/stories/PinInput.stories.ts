import type { Meta, StoryObj } from "@storybook/vue3";
import { PinInput, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof PinInput> = {
  title: "Components/PinInput",
  component: PinInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A one-time code or PIN, one box per character (`v-model`, `@complete`). Typing fills a box and moves to the next, Backspace on an empty box goes back, and pasting (or a code autofilled from a text message: every box has `autocomplete="one-time-code"` and `inputmode="numeric"`) spreads the code over the boxes. Behaviour from `@mild-ui/primitives/pin-input`; keyboard contract: `packages/test-cases/src/keyboard/pin-input.keys.ts`.',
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
    "onUpdate:modelValue": { action: "update:modelValue" },
    onComplete: { action: "complete" },
  },
  args: { length: 4 },
};

export default meta;

type Story = StoryObj<typeof PinInput>;

export const Default: Story = {
  render: (args) => ({
    components: { PinInput },
    setup: () => ({ args }),
    template: '<PinInput v-bind="args" />',
  }),
};

/** Six digits; the complete code is reported once. */
export const OneTimeCode: Story = {
  name: "One-time code",
  render: () => ({
    components: { PinInput, Text },
    setup: () => ({ code: ref(""), done: ref<string | null>(null) }),
    template: `
      <div class="flex flex-col gap-3 items-start">
        <Text as="p">Enter the 6-digit code we sent you (try pasting 123456).</Text>
        <PinInput v-model="code" :length="6" @update:model-value="done = null" @complete="done = $event" />
        <Text as="p" font-size="sm" color="muted">{{ done ? "Complete: " + done : "Typed: " + (code || "nothing yet") }}</Text>
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    components: { PinInput },
    template: `
      <div class="flex flex-col gap-3">
        <PinInput label="PIN" mask default-value="12" />
        <PinInput label="Recovery code" type="alphanumeric" :length="5" size="sm" placeholder="·" />
        <PinInput label="Wrong code" invalid default-value="9999" />
        <PinInput label="Disabled" disabled default-value="42" />
      </div>
    `,
  }),
};
