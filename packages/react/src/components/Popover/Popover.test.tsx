import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";
import { mockLayout } from "../../test-utils/layout";
import { seriousAxeViolations } from "../../test-utils/axe";
import { Popover, type PopoverProps } from "./Popover";

function renderPopover(props: Partial<PopoverProps> = {}) {
  return render(
    <>
      <Popover
        trigger={
          <button type="button" data-layout-reference="">
            Open
          </button>
        }
        label="Details"
        {...props}
      >
        <button type="button">Inside one</button>
        <button type="button">Inside two</button>
      </Popover>
      <button type="button">Outside</button>
    </>,
  );
}

const trigger = () => screen.getByRole("button", { name: "Open" });

describe("Popover", () => {
  it("opens on click, focuses the first control inside, and links the trigger to the panel", async () => {
    const user = userEvent.setup();
    renderPopover();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger());
    const panel = screen.getByRole("dialog", { name: "Details" });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", panel.id);
    expect(screen.getByRole("button", { name: "Inside one" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("toggles closed when the trigger is pressed again", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("closes when Tab leaves the panel, and focus lands on the trigger", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    await user.tab();
    await user.tab();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("keeps Tab inside the panel between its controls", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    await user.tab();
    expect(screen.getByRole("button", { name: "Inside two" })).toHaveFocus();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("can ignore Escape and outside presses", async () => {
    const user = userEvent.setup();
    renderPopover({ closeOnEscape: false, closeOnOutsidePress: false });
    await user.click(trigger());
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("works controlled: the parent owns open", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = renderPopover({ open: false, onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(
      <Popover open onOpenChange={onOpenChange} trigger={<button type="button">Open</button>}>
        <p>Body</p>
      </Popover>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    renderPopover({ disabled: true });
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the trigger's own ref and click handler, and respects preventDefault", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLButtonElement>();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <Popover
        trigger={
          <button type="button" ref={ref} onClick={onClick}>
            Open
          </button>
        }
      >
        <p>Body</p>
      </Popover>,
    );
    await user.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mounts the panel in the container", async () => {
    const user = userEvent.setup();
    const host = document.createElement("div");
    document.body.append(host);
    renderPopover({ container: host });
    await user.click(trigger());
    expect(host).toContainElement(screen.getByRole("dialog"));
    host.remove();
  });

  it("on Escape closes only the popover, not the dialog it was opened from", async () => {
    const user = userEvent.setup();
    const onDialogChange = vi.fn();
    render(
      <Dialog open onOpenChange={onDialogChange}>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Popover trigger={<button type="button">Open</button>} label="Details">
            <p>Body</p>
          </Popover>
        </DialogContent>
      </Dialog>,
    );
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Details" })).not.toBeInTheDocument();
    expect(onDialogChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onDialogChange).toHaveBeenCalledWith(false);
  });

  it("has no serious axe violation while open", async () => {
    const user = userEvent.setup();
    renderPopover();
    await user.click(trigger());
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});

describe("Popover placement", () => {
  let restore: (() => void) | null = null;
  afterEach(() => {
    restore?.();
    restore = null;
  });

  const isPanel = (element: HTMLElement) => element.getAttribute("role") === "dialog";

  it.each([
    ["top", { left: 450, top: 10 }, "bottom"],
    ["bottom", { left: 450, top: 750 }, "top"],
    ["left", { left: 10, top: 400 }, "right"],
    ["right", { left: 890, top: 400 }, "left"],
  ] as const)("flips away from the %s viewport edge", async (placement, at, flipped) => {
    restore = mockLayout(
      { ...at, width: 100, height: 40 },
      { left: 0, top: 0, width: 200, height: 100 },
      isPanel,
    );
    renderPopover({ placement, defaultOpen: true });
    const panel = screen.getByRole("dialog");
    await waitFor(() => expect(panel).toHaveAttribute("data-placement", flipped));
  });

  it("keeps the requested side when there is room", async () => {
    restore = mockLayout(
      { left: 450, top: 400, width: 100, height: 40 },
      { left: 0, top: 0, width: 200, height: 100 },
      isPanel,
    );
    renderPopover({ placement: "top", defaultOpen: true });
    await waitFor(() =>
      expect(screen.getByRole("dialog")).toHaveAttribute("data-placement", "top"),
    );
  });
});
