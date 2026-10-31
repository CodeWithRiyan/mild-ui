import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Menu, MenuItem, MenuSub } from ".";

function setup(onSelect = vi.fn()) {
  const user = userEvent.setup();
  render(
    <>
      <Menu trigger={<button type="button">Actions</button>}>
        <MenuItem onSelect={onSelect}>Cut</MenuItem>
        <MenuItem disabled>Copy</MenuItem>
        <MenuItem onSelect={onSelect}>Paste</MenuItem>
        <MenuSub label="More">
          <MenuItem onSelect={onSelect}>Export</MenuItem>
          <MenuItem onSelect={onSelect}>Share</MenuItem>
        </MenuSub>
        <MenuItem onSelect={onSelect}>Print</MenuItem>
      </Menu>
      <button type="button">After</button>
    </>,
  );
  return { user, onSelect };
}

const item = (name: string) => screen.getByRole("menuitem", { name });
const trigger = () => screen.getByRole("button", { name: "Actions" });

// WAI-ARIA APG menu button + menu.
describe("Menu keyboard (APG menu button and menu)", () => {
  it.each(["{Enter}", " ", "{ArrowDown}"])(
    "%s on the trigger opens on the first item",
    async (key) => {
      const { user } = setup();
      await user.tab();
      await user.keyboard(key);
      expect(item("Cut")).toHaveFocus();
    },
  );

  it("ArrowUp on the trigger opens on the last item", async () => {
    const { user } = setup();
    await user.tab();
    await user.keyboard("{ArrowUp}");
    expect(item("Print")).toHaveFocus();
  });

  it("ArrowDown and ArrowUp move between enabled items and wrap", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{ArrowDown}");
    expect(item("Paste")).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(item("Print")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(item("Cut")).toHaveFocus();
  });

  it("Home and End jump to the first and last items", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{End}");
    expect(item("Print")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("Cut")).toHaveFocus();
  });

  it("typing jumps to the item starting with the characters", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("pr");
    expect(item("Print")).toHaveFocus();
  });

  it.each(["{Enter}", " "])("%s activates the focused item and closes the menu", async (key) => {
    const { user, onSelect } = setup();
    await user.click(trigger());
    await user.keyboard("{ArrowDown}");
    await user.keyboard(key);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("Escape closes the menu and returns focus to the trigger", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("Tab closes the menu", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.tab();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("ArrowRight opens a submenu on its first item; ArrowLeft returns to the parent", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(item("Export")).toHaveFocus();
    expect(item("More")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowDown}");
    expect(item("Share")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("More")).toHaveFocus();
    expect(item("More")).toHaveAttribute("aria-expanded", "false");
  });

  it("Escape in a submenu closes only the submenu", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}{Escape}");
    expect(screen.getByRole("menu", { name: undefined, hidden: false })).toBeInTheDocument();
    expect(item("More")).toHaveFocus();
  });

  it("Enter on a submenu trigger opens it instead of closing the menu", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(item("Export")).toHaveFocus();
  });
});
