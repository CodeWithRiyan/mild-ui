import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@mild-ui/react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";

const meta = {
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s with one tab stop and Arrow/Home/End keys, driven by `@mild-ui/primitives/toggle-group`. Pattern: [WAI-ARIA APG toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) for the roving focus; keyboard tests: `packages/react/src/components/ToggleGroup/ToggleGroup.test.tsx`.',
      },
    },
  },
  argTypes: {
    variant: { control: "radio", options: ["ghost", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    attached: { control: "boolean" },
    loop: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  args: { "aria-label": "Alignment", defaultValue: "left" },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight size={16} />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
} satisfies Story;

function SingleGroupDemo() {
  const [align, setAlign] = useState<string | null>("left");
  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup
        aria-label="Alignment"
        value={align}
        onValueChange={setAlign}
        attached
        variant="outline"
      >
        <ToggleGroupItem value="left" aria-label="Align left">
          <AlignLeft size={16} />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          <AlignCenter size={16} />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right">
          <AlignRight size={16} />
        </ToggleGroupItem>
      </ToggleGroup>
      <output className="text-sm">{align ?? "none"}</output>
    </div>
  );
}

export const Single = {
  render: () => <SingleGroupDemo />,
} satisfies Story;

function MultipleGroupDemo() {
  const [format, setFormat] = useState<string[]>(["bold"]);
  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup aria-label="Format" type="multiple" value={format} onValueChange={setFormat}>
        <ToggleGroupItem value="bold" aria-label="Bold">
          <Bold size={16} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Italic size={16} />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline" disabled>
          <Underline size={16} />
        </ToggleGroupItem>
      </ToggleGroup>
      <output className="text-sm">{format.join(", ") || "none"}</output>
    </div>
  );
}

export const Multiple = {
  render: () => <MultipleGroupDemo />,
} satisfies Story;
