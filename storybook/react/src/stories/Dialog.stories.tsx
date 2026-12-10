import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Tooltip,
  type DialogProps,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Modal dialog (`open` / `onOpenChange`). While open it renders in a portal under an overlay, traps focus, locks the page scroll, closes on Escape (and on the overlay) and returns focus to the trigger. For destructive confirmations use `AlertDialog` (Overlay/AlertDialog). Dialogs, alert dialogs and tooltips share one overlay stack: Escape and overlay clicks go to the topmost one only (see the Nested story). Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) pattern; keyboard and focus tests: `packages/react/src/components/Dialog/Dialog.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "full"] },
    closeOnOverlayClick: { control: "boolean" },
    closeOnEscape: { control: "boolean" },
    blurOverlay: { control: "boolean" },
  },
  args: { size: "md", open: false },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function DialogDemo(args: DialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Edit profile</Button>
      <Dialog {...args} open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
            <div className="flex flex-col gap-1 mt-3">
              <Label htmlFor="name">Name</Label>
              <Input id="name" defaultValue="Ada Lovelace" />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export const Default = {
  render: (args) => <DialogDemo {...args} />,
} satisfies Story;

function NestedDemo() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open settings</Button>
      <Dialog open={open} onOpenChange={setOpen} size="sm">
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              Open the confirmation, then press Escape repeatedly. Each press closes the topmost
              overlay only: the tooltip on Cancel, the alert dialog, the tooltip on Delete account
              (focus is back on it), then this dialog.
            </DialogDescription>
          </DialogBody>
          <DialogFooter>
            <Tooltip label="Asks before deleting">
              <Button variant="destructive" onClick={() => setConfirm(true)}>
                Delete account
              </Button>
            </Tooltip>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirm} onOpenChange={setConfirm} leastDestructiveRef={cancelRef}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete the account?</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogBody>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Tooltip label="Keep the account">
              <Button ref={cancelRef} variant="outline" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
            </Tooltip>
            <Button variant="destructive" onClick={() => setConfirm(false)}>
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** A dialog that opens an alert dialog, with tooltips in both: three overlays on one stack. */
export const Nested = {
  render: () => <NestedDemo />,
} satisfies Story;
