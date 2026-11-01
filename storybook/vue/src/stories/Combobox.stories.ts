import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import { Combobox, type ComboboxOption } from "@mild-ui/vue";

const FRUIT: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "elderberry", label: "Elderberry" },
];

const meta: Meta<typeof Combobox> = {
  title: "Forms/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Autocomplete field ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), list autocomplete). Keyboard model from `@mild-ui/primitives/combobox`, placement from `/positioner`; state also available headless as `useCombobox`. Enter with nothing highlighted submits the form. Tests: `packages/vue/src/components/Combobox/Combobox.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    allowCustomValue: { control: "boolean" },
  },
  args: { options: FRUIT, placeholder: "Pick a fruit", "aria-label": "Fruit" } as never,
  decorators: [
    () => ({ template: '<div style="width: 280px; min-height: 280px"><story /></div>' }),
  ],
};

export default meta;

type Story = StoryObj<typeof Combobox>;

export const Default: Story = {};

export const AsyncOptions: Story = {
  render: (args) => ({
    components: { Combobox },
    setup() {
      const options = ref<ComboboxOption[]>([]);
      const loading = ref(false);
      const onInput = (text: string): void => {
        loading.value = true;
        setTimeout(() => {
          options.value = FRUIT.filter((o) => o.label.toLowerCase().includes(text.toLowerCase()));
          loading.value = false;
        }, 400);
      };
      return { args, options, loading, onInput };
    },
    template: `<Combobox v-bind="args" :options="options" :filter="null" :loading="loading" @update:input-value="onInput" />`,
  }),
};

export const Empty: Story = { args: { options: [], defaultOpen: true } };

export const Loading: Story = { args: { options: [], loading: true, defaultOpen: true } };

export const ErrorState: Story = { args: { options: [], error: true, defaultOpen: true } };
