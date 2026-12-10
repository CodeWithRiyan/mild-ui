import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Button,
  type AlertDialogProps,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A `Dialog` with `role="alertdialog"` for confirmations that interrupt the user. The overlay does not close it and focus starts on the least destructive action (`leastDestructiveRef`); Escape still cancels. Behaviour from `@mild-ui/primitives/dialog`, per the [WAI-ARIA APG alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/) pattern; keyboard and focus tests: `packages/react/src/components/AlertDialog/AlertDialog.test.tsx`.',
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "full"] },
    closeOnEscape: { control: "boolean" },
    blurOverlay: { control: "boolean" },
  },
  args: { size: "sm", open: false },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function AlertDialogDemo(args: AlertDialogProps) {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <AlertDialog {...args} open={open} onOpenChange={setOpen} leastDestructiveRef={cancelRef}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone. All data will be removed.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <Button ref={cancelRef} variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export const Default = {
  render: (args) => <AlertDialogDemo {...args} />,
} satisfies Story;
