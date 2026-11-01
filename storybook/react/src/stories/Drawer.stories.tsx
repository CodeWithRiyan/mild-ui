import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  Alert,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Spinner,
  type DrawerProps,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A modal dialog attached to one edge of the viewport ([APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)). Built on `Dialog` (`@mild-ui/primitives/dialog`): focus trap, Escape, scroll lock and focus return. Tests: `packages/react/src/components/Drawer/Drawer.test.tsx`.",
      },
    },
  },
  argTypes: {
    side: { control: "select", options: ["left", "right", "top", "bottom"] },
    size: { control: "select", options: ["sm", "md", "lg", "full"] },
    open: { control: false },
  },
  args: { open: false },
} satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

function Demo({ children, ...args }: DrawerProps): React.ReactElement {
  const [open, setOpen] = React.useState(args.open);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer {...args} open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow the list.</DrawerDescription>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>{children}</DrawerBody>
          <DrawerFooter>
            <Button onClick={() => setOpen(false)}>Apply</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export const Default = {
  render: (args) => <Demo {...args}>Anything goes in here.</Demo>,
} satisfies Story;

export const Sides = {
  render: (args) => (
    <div className="flex gap-3">
      {(["left", "right", "top", "bottom"] as const).map((side) => (
        <Demo key={side} {...args} side={side}>
          Opens from the {side}.
        </Demo>
      ))}
    </div>
  ),
} satisfies Story;

export const Empty = {
  render: (args) => (
    <Demo {...args} open>
      <p>No filters yet.</p>
    </Demo>
  ),
} satisfies Story;

export const Loading = {
  render: (args) => (
    <Demo {...args} open>
      <div aria-busy="true" className="flex items-center gap-2">
        <Spinner size="sm" /> Loading filters
      </div>
    </Demo>
  ),
} satisfies Story;

export const ErrorState = {
  render: (args) => (
    <Demo {...args} open>
      <Alert status="error" title="Could not load the filters" />
    </Demo>
  ),
} satisfies Story;
