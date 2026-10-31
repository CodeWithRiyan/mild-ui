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
          'Presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s. One tab stop; ArrowLeft/Right/Up/Down move focus (wrapping), Home and End jump to the ends, Enter and Space press the focused item. Driven by `@mild-ui/primitives/toggle-group`; patterns: [WAI-ARIA APG button (toggle)](https://www.w3.org/WAI/ARIA/apg/patterns/button/) and [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/). Keyboard tests: `ToggleGroup/ToggleGroup.keyboard.test.tsx`.',
      },
    },
  },
  argTypes: {
    type: { control: "radio", options: ["single", "multiple"] },
    variant: { control: "radio", options: ["ghost", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    attached: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

function SingleDemo() {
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
  name: "Single",
  render: () => <SingleDemo />,
} satisfies Story;

function MultipleDemo() {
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
  name: "Multiple",
  render: () => <MultipleDemo />,
} satisfies Story;

export const Disabled = {
  render: () => (
    <ToggleGroup aria-label="Format" disabled>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <Bold size={16} />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <Italic size={16} />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
} satisfies Story;
