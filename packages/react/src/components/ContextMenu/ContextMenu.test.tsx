import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "./ContextMenu";
import { MenuItem } from "../Menu";

function Example({
  onOpenChange,
  onRename,
}: {
  onOpenChange?: (open: boolean) => void;
  onRename?: () => void;
}) {
  return (
    <ContextMenu onOpenChange={onOpenChange}>
      <ContextMenuTrigger outlined data-testid="area">
        <button type="button">Project.txt</button>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="File actions">
        <MenuItem onSelect={onRename}>Rename</MenuItem>
        <MenuItem>Delete</MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

describe("ContextMenu", () => {
  it("renders the area, and the menu hidden with the context-menu surface", () => {
    render(<Example />);
    expect(screen.getByTestId("area")).toHaveClass(
      "mild-context-menu-trigger",
      "mild-context-menu-trigger--outlined",
    );
    const menu = screen.getByRole("menu", { hidden: true });
    expect(menu).toHaveClass("mild-menu", "mild-context-menu");
    expect(menu).toHaveAttribute("hidden");
    expect(menu).not.toHaveAttribute("aria-labelledby");
  });

  it("a right click opens the menu at the pointer on its first item", () => {
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    const event = fireEvent.contextMenu(screen.getByRole("button", { name: "Project.txt" }), {
      clientX: 150,
      clientY: 90,
    });
    expect(event).toBe(false);
    const menu = screen.getByRole("menu", { name: "File actions" });
    expect(menu.style.left).toBe("150px");
    expect(menu.style.top).toBe("90px");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("the menu key opens it; Enter selects; focus goes back to the element", async () => {
    const onRename = vi.fn();
    const user = userEvent.setup();
    render(<Example onRename={onRename} />);
    const file = screen.getByRole("button", { name: "Project.txt" });
    act(() => file.focus());
    await user.keyboard("{ContextMenu}");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(file).toHaveFocus();
  });

  it("throws a helpful error when the trigger is used outside a context menu", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ContextMenuTrigger />)).toThrow(
      "<ContextMenuTrigger> must be rendered inside <ContextMenu>",
    );
    error.mockRestore();
  });
});
