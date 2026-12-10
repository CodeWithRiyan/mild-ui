import type { Meta, StoryObj } from "@storybook/vue3";
import { Label, NumberInput, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof NumberInput> = {
  title: "Components/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A number field (`v-model` of a number or `null`): `role="spinbutton"`, per the [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/). ArrowUp / ArrowDown change it by `step`, PageUp / PageDown by ten steps, Home / End go to `min` / `max`; the buttons step too. The text is read and written in `locale` with `@mild-ui/primitives/intl`: in id-ID, "1.500" is fifteen hundred. Behaviour from `@mild-ui/primitives/number-input`; keyboard contract: `packages/test-cases/src/keyboard/number-input.keys.ts`.',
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
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: 1, min: 0, max: 99 },
};

export default meta;

type Story = StoryObj<typeof NumberInput>;

export const Default: Story = {
  render: (args) => ({
    components: { NumberInput },
    setup: () => ({ args }),
    template: '<div class="w-48"><NumberInput v-bind="args" aria-label="Quantity" /></div>',
  }),
};

/** "1.500" is fifteen hundred in Indonesian. */
export const Locale: Story = {
  render: () => ({
    components: { Label, NumberInput, Text },
    setup: () => ({ value: ref<number | null>(1500) }),
    template: `
      <div class="flex flex-col gap-2 w-64">
        <Label for="amount-id">Jumlah (id-ID)</Label>
        <NumberInput id="amount-id" v-model="value" locale="id-ID" :step="100" />
        <Text as="p" font-size="sm" color="muted">Type 1.500 or 2,5: the value is {{ value === null ? "empty" : value }}.</Text>
      </div>
    `,
  }),
};

export const Currency: Story = {
  render: () => ({
    components: { NumberInput },
    setup: () => ({ format: { style: "currency", currency: "EUR" } }),
    template: `
      <div class="w-56">
        <NumberInput aria-label="Price" :default-value="1234.5" locale="de-DE" :step="0.5" :format-options="format" />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    components: { NumberInput },
    template: `
      <div class="flex flex-col gap-3 w-48">
        <NumberInput aria-label="Small" size="sm" :default-value="2" />
        <NumberInput aria-label="Invalid" invalid :default-value="120" />
        <NumberInput aria-label="Disabled" disabled :default-value="5" />
        <NumberInput aria-label="Read-only" read-only hide-stepper :default-value="8" />
      </div>
    `,
  }),
};
