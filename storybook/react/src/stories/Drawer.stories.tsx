import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Button,
  DialogBody,
  DialogCloseButton,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Drawer,
  DrawerContent,
  Text,
  type DrawerSide,
} from "@mild-ui/react";

const meta = {
  title: "Components/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A modal dialog that slides in from a side of the screen: a Dialog (focus trap, Escape, the overlay, focus back to the trigger, scroll lock, on the shared overlay stack) whose panel, `DrawerContent`, is fixed to `side`. Compose it with the Dialog parts. Behaviour from `@mild-ui/primitives/dialog`; keyboard contract: `packages/test-cases/src/keyboard/drawer.keys.ts`.",
      },
    },
  },
  args: { open: false },
} satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

function Demo({ side, defaultOpen = false }: { side: DrawerSide; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open {side}
      </Button>
      <Drawer open={open} onOpenChange={setOpen} side={side}>
        <DrawerContent>
          <DialogHeader>
            <DialogTitle>Filters</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <Text as="p">Narrow the results by status, owner and date.</Text>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Apply</Button>
          </DialogFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export const Default = {
  render: () => (
    <div className="p-6">
      <Demo side="right" />
    </div>
  ),
} satisfies Story;

/** One drawer per side. */
export const Sides = {
  render: () => (
    <div className="flex gap-3 p-6">
      <Demo side="left" />
      <Demo side="right" />
      <Demo side="top" />
      <Demo side="bottom" />
    </div>
  ),
} satisfies Story;

/** Open on the right. */
export const Open = {
  render: () => (
    <div className="p-6">
      <Demo side="right" defaultOpen />
    </div>
  ),
} satisfies Story;
