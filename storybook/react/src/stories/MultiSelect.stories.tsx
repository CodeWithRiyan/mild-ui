import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { MultiSelect, type MultiSelectOption } from "@mild-ui/react";

const FRUIT: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "elderberry", label: "Elderberry" },
];

const meta = {
  title: "Forms/MultiSelect",
  component: MultiSelect,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Select several options ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a multi-selectable listbox). Keyboard model from `@mild-ui/primitives/combobox`, token rules from `/tags`, placement from `/positioner`. Backspace in the empty field removes the last chip. Tests: `packages/react/src/components/MultiSelect/MultiSelect.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    closeOnSelect: { control: "boolean" },
    max: { control: "number" },
    options: { control: false },
  },
  args: { options: FRUIT, "aria-label": "Fruit", placeholder: "Pick fruit" },
  decorators: [
    (Story) => (
      <div style={{ width: 320, minHeight: 300 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Preselected = { args: { defaultValue: ["apple", "cherry"] } } satisfies Story;

export const MaxTwo = {
  args: { max: 2, defaultValue: ["apple"], placeholder: "Pick up to two" },
} satisfies Story;

export const AsyncOptions = {
  render: (args) => {
    const [options, setOptions] = React.useState<MultiSelectOption[]>([]);
    const [loading, setLoading] = React.useState(false);
    return (
      <MultiSelect
        {...args}
        options={options}
        filter={null}
        loading={loading}
        onInputChange={(text) => {
          setLoading(true);
          setTimeout(() => {
            setOptions(FRUIT.filter((o) => o.label.toLowerCase().includes(text.toLowerCase())));
            setLoading(false);
          }, 400);
        }}
      />
    );
  },
} satisfies Story;

/** Nothing matches: the list says so. */
export const Empty = { args: { options: [], defaultOpen: true } } satisfies Story;

/** Options are on their way. */
export const Loading = { args: { options: [], loading: true, defaultOpen: true } } satisfies Story;

/** Loading the options failed. */
export const ErrorState = { args: { options: [], error: true, defaultOpen: true } } satisfies Story;
