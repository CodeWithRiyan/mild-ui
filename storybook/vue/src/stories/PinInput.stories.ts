import type { Meta, StoryObj } from "@storybook/vue3";
import { PinInput } from "@mild-ui/vue";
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
          'A one-time-code field with one cell per character, driven by `@mild-ui/primitives/pin-input`. Typing advances, Backspace steps back, a pasted or autofilled code is spread over the cells, and every cell has `autocomplete="one-time-code"`. Keyboard tests: `packages/vue/src/components/PinInput/PinInput.keyboard.test.ts`.',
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
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
    onComplete: { action: "complete" },
  },
  args: { "aria-label": "Verification code", length: 6 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj<typeof PinInput>;

const render: Story["render"] = (args) => ({
  components: { PinInput },
  setup: () => ({ args }),
  template: '<PinInput v-bind="args" />',
});

export const Default: Story = { render };

export const FourDigits: Story = { args: { length: 4, defaultValue: "12" }, render };

export const Alphanumeric: Story = {
  args: { type: "alphanumeric", defaultValue: "A1b2" },
  render,
};

export const Masked: Story = { args: { mask: true, defaultValue: "1234" }, render };

export const Sizes: Story = {
  render: () => ({
    components: { PinInput },
    template: `
      <div class="flex flex-col gap-3">
        <PinInput aria-label="Small" size="sm" :length="4" />
        <PinInput aria-label="Medium" size="md" :length="4" />
        <PinInput aria-label="Large" size="lg" :length="4" />
      </div>
    `,
  }),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: "1234" }, render };

export const Controlled: Story = {
  render: () => ({
    components: { PinInput },
    setup() {
      const code = ref("");
      const done = ref(false);
      return { code, done };
    },
    template: `
      <div class="flex flex-col gap-2">
        <PinInput
          v-model="code"
          aria-label="Verification code"
          :length="4"
          @change="done = false"
          @complete="done = true"
        />
        <output class="text-sm">{{ done ? "Code " + code + " entered" : "Enter the 4-digit code" }}</output>
      </div>
    `,
  }),
};

/** Nothing entered yet; the placeholder hints at the length. */
export const Empty: Story = { args: { placeholder: "-", defaultValue: "" }, render };

/** The code is being checked: the cells are disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true, defaultValue: "123456" },
  render: (args) => ({
    components: { PinInput },
    setup: () => ({ args }),
    template: '<PinInput v-bind="args" aria-busy="true" />',
  }),
};

/** The code was rejected: the cells are flagged invalid and the message is linked. */
export const Error: Story = {
  render: () => ({
    components: { PinInput },
    template: `
      <div class="flex flex-col gap-2">
        <PinInput aria-label="Verification code" invalid default-value="123456" aria-describedby="pin-error" />
        <p id="pin-error" class="text-sm" role="alert">That code is not right. Try again.</p>
      </div>
    `,
  }),
};
