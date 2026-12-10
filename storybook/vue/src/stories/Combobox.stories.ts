import type { Meta, StoryObj } from "@storybook/vue3";
import { Combobox, Label, Text } from "@mild-ui/vue";
import { ref } from "vue";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "apricot", label: "Apricot" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "mango", label: "Mango", keywords: ["tropical"] },
];

const CITIES = [
  { value: "jakarta", label: "Jakarta", group: "Indonesia" },
  { value: "makassar", label: "Makassar", group: "Indonesia" },
  { value: "jayapura", label: "Jayapura", group: "Indonesia" },
  { value: "kuala-lumpur", label: "Kuala Lumpur", group: "Malaysia" },
  { value: "penang", label: "Penang", group: "Malaysia" },
];

const meta: Meta<typeof Combobox> = {
  title: "Components/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A text input with a popup list of suggestions, filtered as you type: the [WAI-ARIA APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with list autocomplete. Focus stays in the input; the active option is its `aria-activedescendant`. Down Arrow opens the list and moves, Up Arrow moves back, Enter picks, Escape closes and then clears. `allowCustomValue` keeps free text. Behaviour from `@mild-ui/primitives/combobox` (built on `./listbox`); keyboard contract: `packages/test-cases/src/keyboard/combobox.keys.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    allowCustomValue: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { options: FRUITS },
};

export default meta;

type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  render: (args) => ({
    components: { Combobox },
    setup: () => ({ args }),
    template:
      '<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" placeholder="Pick a fruit" /></div>',
  }),
};

/** The list open, in groups. */
export const Grouped: Story = {
  args: { options: CITIES, defaultOpen: true },
  render: (args) => ({
    components: { Combobox },
    setup: () => ({ args }),
    template:
      '<div class="w-64 h-80"><Combobox v-bind="args" aria-label="City" placeholder="Pick a city" /></div>',
  }),
};

/** Free text: what is typed is kept when it is not an option. */
export const FreeText: Story = {
  args: { allowCustomValue: true, defaultValue: "Dragon fruit" },
  render: (args) => ({
    components: { Combobox },
    setup: () => ({ args }),
    template: '<div class="w-64"><Combobox v-bind="args" aria-label="Fruit" /></div>',
  }),
};

export const States: Story = {
  render: () => ({
    components: { Combobox },
    setup: () => ({ fruits: FRUITS }),
    template: `
      <div class="flex flex-col gap-3 w-64">
        <Combobox aria-label="Small" size="sm" :options="fruits" default-value="apple" />
        <Combobox aria-label="Large" size="lg" :options="fruits" default-value="banana" />
        <Combobox aria-label="Invalid" invalid :options="fruits" placeholder="Required" />
        <Combobox aria-label="Disabled" disabled :options="fruits" default-value="cherry" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { Combobox, Label, Text },
    setup: () => ({ fruits: FRUITS, value: ref<string | null>("mango") }),
    template: `
      <div class="flex flex-col gap-2 w-64">
        <Label for="favourite">Favourite fruit</Label>
        <Combobox id="favourite" v-model="value" :options="fruits" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `,
  }),
};
