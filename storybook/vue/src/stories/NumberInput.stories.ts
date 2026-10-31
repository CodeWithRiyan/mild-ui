import type { Meta, StoryObj } from "@storybook/vue3";
import { NumberInput } from "@mild-ui/vue";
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
          "A locale-aware number field: it rejects non-numeric typing, steps with the arrow keys and shows the value formatted for `locale` (`1,234.5` in en-US, `1.234,5` in id-ID). Behaviour comes from `@mild-ui/primitives/number-input`, text handling from `@mild-ui/primitives/i18n`. Pattern: [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/); keyboard tests: `packages/vue/src/components/NumberInput/NumberInput.keyboard.test.ts`.",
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
    readonly: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { ariaLabel: "Quantity", defaultValue: 1234.5 },
};

export default meta;

type Story = StoryObj<typeof NumberInput>;

const render: Story["render"] = (args) => ({
  components: { NumberInput },
  setup: () => ({ args }),
  template: '<div style="width: 14rem"><NumberInput v-bind="args" /></div>',
});

export const Default: Story = { render };

export const English: Story = { args: { locale: "en-US", defaultValue: 1234567.89 }, render };

export const Indonesian: Story = { args: { locale: "id-ID", defaultValue: 1234567.89 }, render };

export const Currency: Story = {
  args: {
    ariaLabel: "Price",
    locale: "id-ID",
    defaultValue: 150000,
    formatOptions: { style: "currency", currency: "IDR", maximumFractionDigits: 0 },
    allowDecimal: false,
    step: 5000,
  },
  render,
};

export const Bounded: Story = { args: { min: 0, max: 10, defaultValue: 5 }, render };

export const Sizes: Story = {
  render: () => ({
    components: { NumberInput },
    template: `
      <div class="flex flex-col gap-3" style="width: 14rem">
        <NumberInput aria-label="Small" size="sm" :default-value="1" />
        <NumberInput aria-label="Medium" size="md" :default-value="2" />
        <NumberInput aria-label="Large" size="lg" :default-value="3" />
      </div>
    `,
  }),
};

export const Disabled: Story = { args: { disabled: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { NumberInput },
    setup() {
      const value = ref<number | null>(3);
      return { value };
    },
    template: `
      <div class="flex flex-col gap-2" style="width: 14rem">
        <NumberInput v-model="value" aria-label="Seats" :min="1" :max="9" />
        <output class="text-sm">Value: {{ value ?? "empty" }}</output>
      </div>
    `,
  }),
};

/** Nothing entered yet. */
export const Empty: Story = {
  args: { ariaLabel: "Quantity", defaultValue: null, placeholder: "0" },
  render,
};

/** The value is on its way: the field is disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true, defaultValue: null, placeholder: "..." },
  render: (args) => ({
    components: { NumberInput },
    setup: () => ({ args }),
    template: '<div style="width: 14rem"><NumberInput v-bind="args" aria-busy="true" /></div>',
  }),
};

/** The value is not acceptable: the field is flagged invalid and the message is linked. */
export const Error: Story = {
  render: () => ({
    components: { NumberInput },
    template: `
      <div class="flex flex-col gap-2" style="width: 14rem">
        <NumberInput aria-label="Quantity" invalid :default-value="0" :min="1" />
        <p id="quantity-error" class="text-sm" role="alert">Enter at least 1.</p>
      </div>
    `,
  }),
};
