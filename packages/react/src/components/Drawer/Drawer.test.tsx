import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Drawer, DrawerContent } from "./Drawer";
import { DialogBody, DialogCloseButton, DialogHeader, DialogTitle } from "../Dialog";
import { Tooltip } from "../Tooltip";

function Example({ onOpenChange = vi.fn() }: { onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <Drawer
        open={open}
        side="top"
        size="sm"
        className="ov"
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
      >
        <DrawerContent className="panel" data-testid="panel">
          <DialogHeader>
            <DialogTitle>Filters</DialogTitle>
            <DialogCloseButton />
          </DialogHeader>
          <DialogBody>
            <Tooltip content="Apply the filters">
              <button type="button">Apply</button>
            </Tooltip>
          </DialogBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}

describe("Drawer", () => {
  it("opens as a modal dialog on its side, with focus inside; closing returns focus", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const panel = screen.getByRole("dialog", { name: "Filters" });
    expect(panel).toHaveClass("mild-drawer", "mild-drawer--top", "mild-drawer--sm", "panel");
    expect(document.querySelector(".mild-drawer-overlay")).toHaveClass(
      "mild-drawer-overlay--top",
      "ov",
    );
    expect(panel.contains(document.activeElement)).toBe(true);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("is on the overlay stack: a tooltip inside closes first on Escape", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const apply = screen.getByRole("button", { name: "Apply" });
    act(() => apply.focus());
    fireEvent.focus(apply);
    await act(async () => {});
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("DrawerContent outside a Drawer is an error, like DialogContent", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <DrawerContent>
          <p>x</p>
        </DrawerContent>,
      ),
    ).toThrow(/must be rendered inside <Dialog>/);
    error.mockRestore();
  });
});
