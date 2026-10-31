import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, Text } from "@mild-ui/react";

const meta = {
  title: "Disclosure/Collapsible",
  component: Collapsible,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A single disclosure: a button with `aria-expanded` / `aria-controls` that shows or hides its content. Enter and Space toggle it. Controlled through `open` / `onOpenChange`, or uncontrolled with `defaultOpen`. Pattern: [WAI-ARIA APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Keyboard tests: `Collapsible/Collapsible.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    defaultOpen: { control: "boolean" },
    disabled: { control: "boolean" },
    onOpenChange: { action: "openChange" },
  },
} satisfies Meta<typeof Collapsible>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <Collapsible {...args} className="w-96">
      <CollapsibleTrigger>Show details</CollapsibleTrigger>
      <CollapsibleContent>
        <Text as="p">
          A single disclosure: a button with aria-expanded that shows or hides its content.
        </Text>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Story;

function ControlledDemo() {
  const [open, setOpen] = useState(true);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-96">
      <CollapsibleTrigger>{open ? "Hide" : "Show"} shipping</CollapsibleTrigger>
      <CollapsibleContent>
        <Text as="p">Ships in 2 days.</Text>
      </CollapsibleContent>
    </Collapsible>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
