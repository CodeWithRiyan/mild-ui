import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  type MenuProps,
} from "./Menu";
import { Button } from "../Button";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";

interface ExampleProps extends MenuProps {
  onSelect?: (name: string) => void;
  grid?: boolean;
  onGridChange?: (checked: boolean) => void;
  size?: string;
  onSizeChange?: (size: string) => void;
}

function Example({ onSelect, grid, onGridChange, size, onSizeChange, ...props }: ExampleProps) {
  return (
    <>
      <Menu {...props}>
        <MenuTrigger>
          <Button>Actions</Button>
        </MenuTrigger>
        <MenuContent className="custom">
          <MenuLabel>File</MenuLabel>
          <MenuItem shortcut="F2" onSelect={() => onSelect?.("rename")}>
            Rename
          </MenuItem>
          <MenuItem textValue="Copy" inset onSelect={() => onSelect?.("copy")}>
            ⧉ Copy
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>Share</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onSelect={() => onSelect?.("email")}>Email</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuGroup label="View">
            <MenuCheckboxItem checked={grid} onCheckedChange={onGridChange}>
              Show grid
            </MenuCheckboxItem>
            <MenuCheckboxItem disabled>Locked</MenuCheckboxItem>
          </MenuGroup>
          <MenuRadioGroup label="Size" value={size} onValueChange={onSizeChange}>
            <MenuRadioItem value="small">Small</MenuRadioItem>
            <MenuRadioItem value="large">Large</MenuRadioItem>
            <MenuRadioItem value="huge" disabled>
              Huge
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuItem destructive disabled onSelect={() => onSelect?.("delete")}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <button type="button">After</button>
    </>
  );
}

const trigger = () => screen.getByRole("button", { name: "Actions" });
const item = (name: string) => screen.getByRole("menuitem", { name });

describe("Menu: structure", () => {
  it("renders a hidden menu in the body, named by its button", () => {
    render(<Example />);
    const menu = document.getElementById(trigger().getAttribute("aria-controls")!)!;
    expect(menu).toHaveAttribute("role", "menu");
    expect(menu).toHaveAttribute("hidden");
    expect(menu).toHaveAttribute("aria-labelledby", trigger().id);
    expect(menu).toHaveClass("mild-menu", "custom");
    expect(menu.parentElement).toBe(document.body);
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
  });

  it("renders labels, groups, separators, shortcuts and indicators", async () => {
    render(<Example defaultOpen grid size="large" />);
    await act(async () => {});
    const menu = screen.getByRole("menu", { name: "Actions" });
    expect(within(menu).getByText("File")).toHaveAttribute("role", "presentation");
    expect(within(menu).getByRole("group", { name: "View" })).toHaveClass("mild-menu__group");
    expect(within(menu).getByRole("separator")).toHaveClass("mild-menu__separator");
    expect(within(menu).getByText("F2")).toHaveAttribute("aria-hidden", "true");
    expect(item("Rename")).toHaveAccessibleName("Rename");
    expect(item("⧉ Copy")).toHaveClass("mild-menu__item--inset");
    expect(item("⧉ Copy")).toHaveAttribute("data-text-value", "Copy");
    expect(screen.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "Large" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("menuitemradio", { name: "Large" }).querySelector("svg"),
    ).not.toBeNull();
    const share = item("Share");
    expect(share).toHaveAttribute("aria-haspopup", "menu");
    const sub = document.getElementById(share.getAttribute("aria-controls")!)!;
    expect(sub).toHaveAttribute("role", "menu");
    expect(sub).toHaveAttribute("aria-labelledby", share.id);
    expect(sub).toHaveAttribute("hidden");
  });
});

describe("Menu: content id", () => {
  it("an id given to the menu does not replace the one the button's aria-controls names", () => {
    render(
      <Menu>
        <MenuTrigger>
          <Button>Actions</Button>
        </MenuTrigger>
        <MenuContent id="mine" data-testid="menu">
          <MenuItem>Rename</MenuItem>
        </MenuContent>
      </Menu>,
    );
    const menu = screen.getByTestId("menu");
    expect(menu.id).not.toBe("mine");
    expect(screen.getByRole("button", { name: "Actions" })).toHaveAttribute(
      "aria-controls",
      menu.id,
    );
  });
});

describe("Menu: selection", () => {
  it("clicking an item selects it and closes the menu, focus back on the button", async () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<Example onSelect={onSelect} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(item("Rename")).toHaveFocus();
    await user.click(item("⧉ Copy"));
    expect(onSelect).toHaveBeenCalledWith("copy");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("checkbox and radio items report their change and keep the menu open", async () => {
    const onGridChange = vi.fn();
    const onSizeChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Example
        defaultOpen
        grid={false}
        onGridChange={onGridChange}
        size="small"
        onSizeChange={onSizeChange}
      />,
    );
    await act(async () => {});
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Show grid" }));
    expect(onGridChange).toHaveBeenCalledWith(true);
    await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
    expect(onSizeChange).toHaveBeenCalledWith("large");
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("disabled items do nothing", async () => {
    const onSelect = vi.fn();
    const onSizeChange = vi.fn();
    render(<Example defaultOpen onSelect={onSelect} size="small" onSizeChange={onSizeChange} />);
    await act(async () => {});
    fireEvent.click(item("Delete"));
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Locked" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Huge" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSizeChange).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("an item's own click handler can prevent the selection", async () => {
    const onSelect = vi.fn();
    render(
      <Menu defaultOpen>
        <MenuTrigger>
          <Button>Actions</Button>
        </MenuTrigger>
        <MenuContent aria-label="Things">
          <MenuItem onClick={(event) => event.preventDefault()} onSelect={onSelect}>
            Guarded
          </MenuItem>
          <MenuCheckboxItem onClick={(event) => event.preventDefault()}>
            Guarded box
          </MenuCheckboxItem>
          <MenuRadioGroup defaultValue="a">
            <MenuRadioItem value="b" onClick={(event) => event.preventDefault()}>
              Guarded radio
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    await act(async () => {});
    fireEvent.click(item("Guarded"));
    fireEvent.click(screen.getByRole("menuitemcheckbox"));
    fireEvent.click(screen.getByRole("menuitemradio"));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitemcheckbox")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitemradio")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menu", { name: "Things" })).not.toHaveAttribute("aria-labelledby");
  });

  it("uncontrolled checkbox and radio items keep their own state", async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    await act(async () => {});
    const grid = screen.getByRole("menuitemcheckbox", { name: "Show grid" });
    expect(grid).toHaveAttribute("aria-checked", "false");
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-checked", "true");
    const small = screen.getByRole("menuitemradio", { name: "Small" });
    expect(small).toHaveAttribute("aria-checked", "false");
    await user.click(small);
    expect(small).toHaveAttribute("aria-checked", "true");
  });
});

describe("Menu: keyboard and submenus", () => {
  it("ArrowDown opens, typeahead uses textValue, ArrowRight opens the submenu", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<Example onSelect={onSelect} />);
    act(() => trigger().focus());
    await user.keyboard("{ArrowDown}");
    expect(item("Rename")).toHaveFocus();
    await user.keyboard("c");
    expect(item("⧉ Copy")).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(item("Email")).toHaveFocus();
    expect(item("Share")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("email");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("hovering the submenu item opens it", async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen />);
    await act(async () => {});
    await user.hover(item("Share"));
    expect(screen.getByRole("menu", { name: "Share" })).toBeVisible();
    await user.hover(item("Rename"));
    expect(screen.queryByRole("menu", { name: "Share" })).toBeNull();
  });

  it("with loop off, the arrows stop at the ends", async () => {
    const user = userEvent.setup();
    render(<Example loop={false} placement="top-end" />);
    act(() => trigger().focus());
    await user.keyboard("{Enter}{ArrowUp}");
    expect(item("Rename")).toHaveFocus();
  });

  it("is controlled by `open`", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<Example open={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("menu")).toBeNull();
    rerender(<Example open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("inside a dialog, Escape closes the submenu, then the menu, then the dialog", async () => {
    const onDialog = vi.fn();
    const user = userEvent.setup();
    render(
      <Dialog open onOpenChange={onDialog}>
        <DialogContent>
          <DialogTitle>Settings</DialogTitle>
          <Example />
        </DialogContent>
      </Dialog>,
    );
    await act(async () => {});
    await user.click(trigger());
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(item("Email")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(item("Share")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(trigger()).toHaveFocus();
    expect(onDialog).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onDialog).toHaveBeenCalledWith(false);
  });
});

describe("Menu: parts outside a menu", () => {
  it("throw helpful errors", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<MenuContent />)).toThrow("<MenuContent> must be rendered inside <Menu>");
    expect(() => render(<MenuSubTrigger />)).toThrow("<MenuSubTrigger> must be rendered inside");
    expect(() => render(<MenuRadioItem value="a" />)).toThrow(
      "<MenuRadioItem> must be rendered inside <MenuRadioGroup>",
    );
    error.mockRestore();
  });
});
