import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { seriousAxeViolations } from "../../test-utils/axe";
import {
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  type MenuProps,
} from ".";

function renderMenu(props: Partial<MenuProps> = {}, onSelect = vi.fn()) {
  render(
    <Menu trigger={<button type="button">Actions</button>} label="File" {...props}>
      <MenuLabel>Edit</MenuLabel>
      <MenuItem onSelect={onSelect} shortcut="Ctrl+X">
        Cut
      </MenuItem>
      <MenuItem disabled onSelect={onSelect}>
        Copy
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="danger" onSelect={onSelect}>
        Delete
      </MenuItem>
      <MenuSub label="More">
        <MenuItem onSelect={onSelect}>Export</MenuItem>
      </MenuSub>
    </Menu>,
  );
  return onSelect;
}

const trigger = () => screen.getByRole("button", { name: "Actions" });

describe("Menu", () => {
  it("opens on click, focuses the first item, and describes the popup on the trigger", async () => {
    const user = userEvent.setup();
    renderMenu();
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(trigger());
    const menu = screen.getByRole("menu", { name: "File" });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", menu.id);
    expect(screen.getByRole("menuitem", { name: /^Cut/ })).toHaveFocus();
  });

  it("choosing an item calls onSelect, closes the menu and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onSelect = renderMenu();
    await user.click(trigger());
    await user.click(screen.getByRole("menuitem", { name: /^Cut/ }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("a disabled item neither selects nor closes", async () => {
    const user = userEvent.setup();
    const onSelect = renderMenu();
    await user.click(trigger());
    await user.click(screen.getByRole("menuitem", { name: "Copy" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(trigger());
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("toggles closed when the trigger is pressed again", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("renders the shortcut hint, the label, the separator and the danger variant", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(trigger());
    expect(screen.getByRole("menuitem", { name: /Cut/ })).toHaveTextContent("Ctrl+X");
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveClass("mild-menu__item--danger");
    expect(screen.getByText("Edit")).toHaveClass("mild-menu__label");
  });

  it("works controlled and does not open when disabled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderMenu({ open: false, onOpenChange });
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("stays closed when disabled", async () => {
    const user = userEvent.setup();
    renderMenu({ disabled: true });
    await user.click(trigger());
    await user.type(trigger(), "{ArrowDown}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens a submenu by click and selecting inside it closes everything", async () => {
    const user = userEvent.setup();
    const onSelect = renderMenu();
    await user.click(trigger());
    const more = screen.getByRole("menuitem", { name: "More" });
    expect(more).toHaveAttribute("aria-haspopup", "menu");
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("menuitem", { name: "Export" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("has no serious axe violation while open, with the submenu closed or open", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(trigger());
    expect(await seriousAxeViolations(document.body)).toEqual([]);
    await user.click(screen.getByRole("menuitem", { name: "More" }));
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});

describe("Menu checkable items", () => {
  it("MenuCheckboxItem toggles, reports, and keeps working controlled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Menu trigger={<button type="button">View</button>} defaultOpen>
        <MenuCheckboxItem onCheckedChange={onCheckedChange} keepOpen>
          Show grid
        </MenuCheckboxItem>
        <MenuCheckboxItem checked disabled>
          Locked
        </MenuCheckboxItem>
      </Menu>,
    );
    const grid = screen.getByRole("menuitemcheckbox", { name: "Show grid" });
    expect(grid).toHaveAttribute("aria-checked", "false");
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    const locked = screen.getByRole("menuitemcheckbox", { name: "Locked" });
    await user.click(locked);
    expect(locked).toHaveAttribute("aria-checked", "true");
  });

  it("MenuCheckboxItem controlled follows the checked prop", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Menu trigger={<button type="button">View</button>} defaultOpen>
        <MenuCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
          Show grid
        </MenuCheckboxItem>
      </Menu>,
    );
    await user.click(screen.getByRole("menuitemcheckbox"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("menuitemcheckbox")).not.toBeInTheDocument();
  });

  it("MenuRadioGroup selects one item at a time", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Menu trigger={<button type="button">Sort</button>} defaultOpen>
        <MenuRadioGroup defaultValue="name" onValueChange={onValueChange} aria-label="Sort by">
          <MenuRadioItem value="name" keepOpen>
            Name
          </MenuRadioItem>
          <MenuRadioItem value="date" keepOpen>
            Date
          </MenuRadioItem>
        </MenuRadioGroup>
      </Menu>,
    );
    const group = screen.getByRole("group", { name: "Sort by" });
    expect(within(group).getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(group).getByRole("menuitemradio", { name: "Date" }));
    expect(onValueChange).toHaveBeenCalledWith("date");
    expect(within(group).getByRole("menuitemradio", { name: "Date" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(within(group).getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("MenuRadioGroup controlled follows the value prop; a radio item needs a group", async () => {
    const user = userEvent.setup();
    render(
      <Menu trigger={<button type="button">Sort</button>} defaultOpen>
        <MenuRadioGroup value="name">
          <MenuRadioItem value="name">Name</MenuRadioItem>
          <MenuRadioItem value="date" disabled>
            Date
          </MenuRadioItem>
        </MenuRadioGroup>
      </Menu>,
    );
    await user.click(screen.getByRole("menuitemradio", { name: "Date" }));
    expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<MenuRadioItem value="x">X</MenuRadioItem>)).toThrow(/MenuRadioGroup/);
    error.mockRestore();
  });
});
