import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { DrawerSide } from "../../types";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  type DrawerProps,
} from "./Drawer";

function renderDrawer(props: Partial<DrawerProps> = {}) {
  return render(
    <>
      <button type="button">Open</button>
      <Drawer open onOpenChange={vi.fn()} {...props}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow the list</DrawerDescription>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <input aria-label="Name" />
          </DrawerBody>
          <DrawerFooter>
            <button type="button">Apply</button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>,
  );
}

describe("Drawer", () => {
  it("renders a named, described modal dialog in a portal", () => {
    renderDrawer();
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Narrow the list");
    expect(dialog.parentElement?.parentElement).toBe(document.body);
  });

  it("renders nothing while closed", () => {
    renderDrawer({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each<DrawerSide>(["left", "right", "top", "bottom"])("slides in from the %s", (side) => {
    renderDrawer({ side });
    expect(screen.getByRole("dialog")).toHaveClass(`mild-drawer--${side}`);
    expect(document.querySelector("[data-dialog-overlay]")).toHaveClass(
      `mild-drawer-overlay--${side}`,
    );
  });

  it("defaults to the right side at medium size, and takes a size", () => {
    const { unmount } = renderDrawer();
    expect(screen.getByRole("dialog")).toHaveClass("mild-drawer--right", "mild-drawer--md");
    unmount();
    renderDrawer({ size: "full" });
    expect(screen.getByRole("dialog")).toHaveClass("mild-drawer--full");
  });

  it("moves focus in, traps Tab, and closes on Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange });
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Apply" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes from the close button and on a press on the overlay", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    await user.click(document.querySelector("[data-dialog-overlay]") as HTMLElement);
    expect(onOpenChange).toHaveBeenCalledTimes(2);
  });

  it("returns focus to the trigger when it closes", () => {
    const { rerender } = render(
      <>
        <button type="button">Open</button>
        <Drawer open={false}>
          <DrawerContent aria-label="Menu" />
        </Drawer>
      </>,
    );
    screen.getByRole("button", { name: "Open" }).focus();
    rerender(
      <>
        <button type="button">Open</button>
        <Drawer open>
          <DrawerContent aria-label="Menu" />
        </Drawer>
      </>,
    );
    expect(screen.getByRole("dialog")).toHaveFocus();
    rerender(
      <>
        <button type="button">Open</button>
        <Drawer open={false}>
          <DrawerContent aria-label="Menu" />
        </Drawer>
      </>,
    );
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("exposes its parts as properties and forwards the content ref", () => {
    const ref = React.createRef<HTMLDivElement>();
    expect(Drawer.Content).toBe(DrawerContent);
    expect(Drawer.Title).toBe(DrawerTitle);
    expect(Drawer.Header).toBe(DrawerHeader);
    expect(Drawer.Description).toBe(DrawerDescription);
    expect(Drawer.Body).toBe(DrawerBody);
    expect(Drawer.Footer).toBe(DrawerFooter);
    expect(Drawer.CloseButton).toBe(DrawerCloseButton);
    render(
      <Drawer open>
        <Drawer.Content ref={ref} className="mine" aria-label="Menu" />
      </Drawer>,
    );
    expect(ref.current).toBe(screen.getByRole("dialog"));
    expect(ref.current).toHaveClass("mine", "mild-drawer");
  });
});

itHasNoSeriousAxeViolations("Drawer", () => (
  <Drawer open>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Filters</DrawerTitle>
      </DrawerHeader>
      <DrawerBody>Body</DrawerBody>
    </DrawerContent>
  </Drawer>
));
