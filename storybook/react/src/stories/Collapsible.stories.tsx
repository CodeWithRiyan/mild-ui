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
          "A single disclosure: `CollapsibleTrigger` is a button with `aria-expanded` / `aria-controls` that shows or hides `CollapsibleContent`. Controlled through `open` / `onOpenChange`, or uncontrolled with `defaultOpen`. Pattern: [WAI-ARIA APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/); keyboard tests: `packages/react/src/components/Collapsible/Collapsible.test.tsx`.",
      },
    },
  },
  argTypes: {
    defaultOpen: { control: "boolean" },
    disabled: { control: "boolean" },
    onOpenChange: { action: "openChange" },
  },
  args: {},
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
    <div className="flex flex-col gap-3 w-96">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
        <CollapsibleContent>
          <Text as="p">Ships within 2 business days.</Text>
        </CollapsibleContent>
      </Collapsible>
      <output className="text-sm">{open ? "open" : "closed"}</output>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;

export const Disabled = {
  render: () => (
    <Collapsible disabled className="w-96">
      <CollapsibleTrigger>Locked section</CollapsibleTrigger>
      <CollapsibleContent>
        <Text as="p">Not reachable while disabled.</Text>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Story;
