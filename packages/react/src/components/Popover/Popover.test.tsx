import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  type PopoverProps,
} from "./Popover";
import { Button } from "../Button";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";

function Example(props: PopoverProps & { contentProps?: Record<string, unknown> }) {
  const { contentProps, ...rest } = props;
  return (
    <>
      <Popover {...rest}>
        <PopoverTrigger>
          <Button>Filters</Button>
        </PopoverTrigger>
        <PopoverContent {...contentProps}>
          <input aria-label="Search" />
          <PopoverClose>
            <Button>Done</Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
      <button type="button">Outside</button>
    </>
  );
}

const trigger = () => screen.getByRole("button", { name: "Filters" });

describe("Popover", () => {
  it("wires the trigger to a hidden dialog rendered in the body", () => {
    render(<Example />);
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    const content = screen.getByRole("dialog", { hidden: true });
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(content).toHaveAttribute("hidden");
    expect(content).toHaveAttribute("aria-labelledby", trigger().id);
    expect(content.parentElement).toBe(document.body);
  });

  it("an id given to the content does not replace the one the trigger's aria-controls names", () => {
    render(<Example contentProps={{ id: "mine", "data-testid": "content" }} />);
    const content = screen.getByTestId("content");
    expect(content.id).not.toBe("mine");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("opens on click with focus inside, closes on Escape with focus back", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("closes on a click outside and through PopoverClose", async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    await act(async () => {});
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("is controlled by `open`: a parent that ignores the change keeps it as it is", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Example open={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    rerender(<Example open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("traps focus with trapFocus", async () => {
    const user = userEvent.setup();
    render(<Example trapFocus />);
    await user.click(trigger());
    await user.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
  });

  it("takes its own name, an initial focus and an arrow", async () => {
    function Custom() {
      const done = React.useRef<HTMLButtonElement>(null);
      return (
        <Popover defaultOpen placement="top-start">
          <PopoverTrigger>
            <Button>Filters</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Filter options" arrow initialFocusRef={done} className="x">
            <input aria-label="Search" />
            <Button ref={done}>Done</Button>
          </PopoverContent>
        </Popover>
      );
    }
    render(<Custom />);
    await act(async () => {});
    const content = screen.getByRole("dialog", { name: "Filter options" });
    expect(content).not.toHaveAttribute("aria-labelledby");
    expect(content).toHaveClass("mild-popover", "x");
    expect(content.querySelector(".mild-popover__arrow")).toHaveAttribute("data-side");
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
  });

  it("inside a dialog, Escape closes the popover first", async () => {
    const user = userEvent.setup();
    const onDialog = vi.fn();
    render(
      <Dialog open onOpenChange={onDialog}>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Popover>
            <PopoverTrigger>
              <Button>Filters</Button>
            </PopoverTrigger>
            <PopoverContent>
              <input aria-label="Search" />
            </PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>,
    );
    await act(async () => {});
    await user.click(trigger());
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Filters" })).toBeNull();
    expect(onDialog).not.toHaveBeenCalled();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onDialog).toHaveBeenCalledWith(false);
  });

  it("keeps the trigger's own props and handlers", () => {
    const onClick = vi.fn();
    render(
      <Popover>
        <PopoverTrigger>
          <Button id="own" className="mine" onClick={onClick}>
            Filters
          </Button>
        </PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    );
    expect(trigger()).toHaveAttribute("id", "own");
    expect(trigger()).toHaveClass("mine");
    fireEvent.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("PopoverClose runs its child's own click handler too", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Popover defaultOpen>
        <PopoverTrigger>
          <Button>Filters</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverClose>
            <Button onClick={onClick}>Done</Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    await act(async () => {});
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("throws a helpful error when a part is used outside a popover", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<PopoverContent />)).toThrow("<PopoverContent> must be rendered inside");
    error.mockRestore();
  });
});
