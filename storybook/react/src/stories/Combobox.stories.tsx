import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Combobox, Label, Text } from "@mild-ui/react";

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

const meta = {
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
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Fruit", options: FRUITS, placeholder: "Pick a fruit" },
} satisfies Meta<typeof Combobox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-64">
      <Combobox {...args} />
    </div>
  ),
} satisfies Story;

/** The list open, in groups. */
export const Grouped = {
  args: { "aria-label": "City", options: CITIES, defaultOpen: true, placeholder: "Pick a city" },
  render: (args) => (
    <div className="w-64 h-80">
      <Combobox {...args} />
    </div>
  ),
} satisfies Story;

/** Free text: what is typed is kept when it is not an option. */
export const FreeText = {
  args: { "aria-label": "Fruit", allowCustomValue: true, defaultValue: "Dragon fruit" },
  render: (args) => (
    <div className="w-64">
      <Combobox {...args} />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3 w-64">
      <Combobox aria-label="Small" size="sm" options={FRUITS} defaultValue="apple" />
      <Combobox aria-label="Large" size="lg" options={FRUITS} defaultValue="banana" />
      <Combobox aria-label="Invalid" invalid options={FRUITS} placeholder="Required" />
      <Combobox aria-label="Disabled" disabled options={FRUITS} defaultValue="cherry" />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string | null>("mango");
  return (
    <div className="flex flex-col gap-2 w-64">
      <Label htmlFor="favourite">Favourite fruit</Label>
      <Combobox id="favourite" options={FRUITS} value={value} onValueChange={setValue} />
      <Text as="p" fontSize="sm" color="muted">
        Value: {value ?? "null"}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
