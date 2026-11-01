import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import { MultiSelect, type MultiSelectOption } from "@mild-ui/vue";

const FRUIT: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "elderberry", label: "Elderberry" },
];

const meta: Meta<typeof MultiSelect> = {
  title: "Forms/MultiSelect",
  component: MultiSelect,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Select several options ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a multi-selectable listbox). Keyboard model from `@mild-ui/primitives/combobox`, token rules from `/tags`, placement from `/positioner`. Backspace in the empty field removes the last chip. Tests: `packages/vue/src/components/MultiSelect/MultiSelect.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    closeOnSelect: { control: "boolean" },
    max: { control: "number" },
  },
  args: { options: FRUIT, placeholder: "Pick fruit", "aria-label": "Fruit" } as never,
  decorators: [
    () => ({ template: '<div style="width: 320px; min-height: 300px"><story /></div>' }),
  ],
};

export default meta;

type Story = StoryObj<typeof MultiSelect>;

export const Default: Story = {};

export const Preselected: Story = { args: { defaultValue: ["apple", "cherry"] } };

export const MaxTwo: Story = {
  args: { max: 2, defaultValue: ["apple"], placeholder: "Pick up to two" },
};

export const AsyncOptions: Story = {
  render: (args) => ({
    components: { MultiSelect },
    setup() {
      const options = ref<MultiSelectOption[]>([]);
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
    template: `<MultiSelect v-bind="args" :options="options" :filter="null" :loading="loading" @update:input-value="onInput" />`,
  }),
};

/** Nothing matches: the list says so. */
export const Empty: Story = { args: { options: [], defaultOpen: true } };

/** Options are on their way. */
export const Loading: Story = { args: { options: [], loading: true, defaultOpen: true } };

/** Loading the options failed. */
export const ErrorState: Story = { args: { options: [], error: true, defaultOpen: true } };
