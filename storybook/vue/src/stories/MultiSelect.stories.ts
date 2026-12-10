import type { Meta, StoryObj } from "@storybook/vue3";
import { MultiSelect, Text } from "@mild-ui/vue";
import { ref } from "vue";

const SKILLS = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "angular", label: "Angular" },
  { value: "solid", label: "Solid" },
  { value: "qwik", label: "Qwik", disabled: true },
];

const meta: Meta<typeof MultiSelect> = {
  title: "Components/MultiSelect",
  component: MultiSelect,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Several values picked from a list: a combobox (`aria-multiselectable` listbox) whose values show as tags with a Remove button. Typing filters, Enter or a click toggles the active option and leaves the list open, Backspace in the empty input removes the last value; `max` caps the count. Behaviour from `@mild-ui/primitives/combobox`; keyboard contract: `packages/test-cases/src/keyboard/multi-select.keys.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    max: { control: "number" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { options: SKILLS, defaultValue: ["react", "vue"] },
};

export default meta;

type Story = StoryObj<typeof MultiSelect>;

export const Default: Story = {
  render: (args) => ({
    components: { MultiSelect },
    setup: () => ({ args }),
    template:
      '<div class="w-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>',
  }),
};

/** At most two: the other options are disabled once two are picked. */
export const Max: Story = {
  args: { max: 2, defaultOpen: true },
  render: (args) => ({
    components: { MultiSelect },
    setup: () => ({ args }),
    template:
      '<div class="w-80 h-80"><MultiSelect v-bind="args" aria-label="Skills" placeholder="Add a skill" /></div>',
  }),
};

export const States: Story = {
  render: () => ({
    components: { MultiSelect },
    setup: () => ({ skills: SKILLS }),
    template: `
      <div class="flex flex-col gap-3 w-80">
        <MultiSelect aria-label="Small" size="sm" :options="skills" :default-value="['react']" />
        <MultiSelect aria-label="Invalid" invalid :options="skills" placeholder="Pick one or more" />
        <MultiSelect aria-label="Disabled" disabled :options="skills" :default-value="['svelte']" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { MultiSelect, Text },
    setup: () => ({ skills: SKILLS, value: ref<string[]>(["solid"]) }),
    template: `
      <div class="flex flex-col gap-2 w-80">
        <MultiSelect v-model="value" aria-label="Frameworks" :options="skills" />
        <Text as="p" font-size="sm" color="muted">Value: {{ JSON.stringify(value) }}</Text>
      </div>
    `,
  }),
};
