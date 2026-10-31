import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "./AlertDialog";

function Page() {
  const [open, setOpen] = React.useState(false);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <AlertDialog open={open} onOpenChange={setOpen} leastDestructiveRef={cancelRef}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <button ref={cancelRef} type="button" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button">Confirm</button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <button type="button">Outside</button>
    </>
  );
}

async function openDialog() {
  const user = userEvent.setup();
  render(<Page />);
  await user.tab();
  await user.keyboard("{Enter}");
  return user;
}
const button = (name: string) => screen.getByRole("button", { name });

describe("AlertDialog keyboard (APG alertdialog pattern)", () => {
  it("opens with Enter and focuses the least destructive action", async () => {
    await openDialog();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(button("Cancel")).toHaveFocus();
  });

  it("Tab moves forward through the dialog and wraps back to the first control", async () => {
    const user = await openDialog();
    await user.tab();
    expect(button("Confirm")).toHaveFocus();
    await user.tab();
    expect(button("Cancel")).toHaveFocus();
  });

  it("Shift+Tab moves backward and wraps to the last control", async () => {
    const user = await openDialog();
    await user.tab({ shift: true });
    expect(button("Confirm")).toHaveFocus();
    await user.tab({ shift: true });
    expect(button("Cancel")).toHaveFocus();
  });

  it("Tab never reaches content outside the dialog", async () => {
    const user = await openDialog();
    for (let step = 0; step < 6; step += 1) {
      await user.tab();
      expect(screen.getByRole("alertdialog")).toContainElement(
        document.activeElement as HTMLElement,
      );
    }
  });

  it("Escape closes the dialog and returns focus to the opener", async () => {
    const user = await openDialog();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(button("Open")).toHaveFocus();
  });
});
