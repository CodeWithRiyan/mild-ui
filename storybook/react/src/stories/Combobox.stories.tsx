import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Combobox, type ComboboxOption } from "@mild-ui/react";

const FRUIT: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
  { value: "elderberry", label: "Elderberry" },
];

const meta = {
  title: "Forms/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Autocomplete field ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), list autocomplete). Keyboard model from `@mild-ui/primitives/combobox`, placement from `/positioner`; state also available headless as `useCombobox`. Enter with nothing highlighted submits the form. Tests: `packages/react/src/components/Combobox/Combobox.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    allowCustomValue: { control: "boolean" },
    options: { control: false },
  },
  args: { options: FRUIT, "aria-label": "Fruit", placeholder: "Pick a fruit" },
  decorators: [
    (Story) => (
      <div style={{ width: 280, minHeight: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const AsyncOptions = {
  render: (args) => {
    const [options, setOptions] = React.useState<ComboboxOption[]>([]);
    const [loading, setLoading] = React.useState(false);
    return (
      <Combobox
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

export const Empty = { args: { options: [], defaultOpen: true } } satisfies Story;

export const Loading = { args: { options: [], loading: true, defaultOpen: true } } satisfies Story;

export const ErrorState = { args: { options: [], error: true, defaultOpen: true } } satisfies Story;
