import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Toggle } from "@mild-ui/react";
import { Bold, Italic } from "lucide-react";

const meta = {
  title: "Components/Toggle",
  component: Toggle,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A two-state button (`aria-pressed`). Controlled through `pressed` / `onPressedChange`, or uncontrolled with `defaultPressed`. `ToggleGroup` presses one (`type="single"`) or many (`type="multiple"`) `ToggleGroupItem`s with one tab stop and Arrow/Home/End keys, driven by `@mild-ui/primitives/toggle-group`. Patterns: [WAI-ARIA APG button (toggle)](https://www.w3.org/WAI/ARIA/apg/patterns/button/) and [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) for the group\'s roving focus; keyboard tests: `packages/react/src/components/Toggle/Toggle.test.tsx` and `ToggleGroup/ToggleGroup.test.tsx`.',
      },
    },
  },
  argTypes: {
    variant: { control: "radio", options: ["ghost", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    defaultPressed: { control: "boolean" },
    onPressedChange: { action: "pressedChange" },
  },
  args: { "aria-label": "Bold", children: <Bold size={16} /> },
} satisfies Meta<typeof Toggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function ControlledDemo() {
  const [italic, setItalic] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <Toggle aria-label="Italic" pressed={italic} onPressedChange={setItalic} variant="outline">
        <Italic size={16} />
      </Toggle>
      <output className="text-sm">{italic ? "on" : "off"}</output>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
