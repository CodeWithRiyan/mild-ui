import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Button,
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
          '`role="alertdialog"` modal for a destructive or urgent decision. The overlay does not close it; focus starts on the least destructive action (`leastDestructiveRef`). Keys: Tab and Shift+Tab cycle inside the dialog (focus trap), Escape closes it and returns focus to the opener. Driven by `@mild-ui/primitives/dialog`; pattern: [WAI-ARIA APG alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/). Keyboard tests: `AlertDialog/AlertDialog.keyboard.test.tsx`.',
      },
    },
  },
  argTypes: {
    open: { control: false },
    onOpenChange: { action: "openChange" },
  },
  args: { open: false, onOpenChange: () => undefined, children: null },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function Demo() {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen} leastDestructiveRef={cancelRef}>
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
  render: () => <Demo />,
} satisfies Story;
