import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { MultiSelect, Text } from "@mild-ui/react";

const SKILLS = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "svelte", label: "Svelte" },
  { value: "angular", label: "Angular" },
  { value: "solid", label: "Solid" },
  { value: "qwik", label: "Qwik", disabled: true },
];

const meta = {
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
    onValueChange: { action: "valueChange" },
  },
  args: {
    "aria-label": "Skills",
    options: SKILLS,
    defaultValue: ["react", "vue"],
    placeholder: "Add a skill",
  },
} satisfies Meta<typeof MultiSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-80">
      <MultiSelect {...args} />
    </div>
  ),
} satisfies Story;

/** At most two: the other options are disabled once two are picked. */
export const Max = {
  args: { max: 2, defaultOpen: true },
  render: (args) => (
    <div className="w-80 h-80">
      <MultiSelect {...args} />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      <MultiSelect aria-label="Small" size="sm" options={SKILLS} defaultValue={["react"]} />
      <MultiSelect aria-label="Invalid" invalid options={SKILLS} placeholder="Pick one or more" />
      <MultiSelect aria-label="Disabled" disabled options={SKILLS} defaultValue={["svelte"]} />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string[]>(["solid"]);
  return (
    <div className="flex flex-col gap-2 w-80">
      <MultiSelect
        aria-label="Frameworks"
        options={SKILLS}
        value={value}
        onValueChange={setValue}
      />
      <Text as="p" fontSize="sm" color="muted">
        Value: {JSON.stringify(value)}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
