import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { seriousAxeViolations } from "../../test-utils/axe";
import { MenuItem, MenuSub } from "../Menu";
import { ContextMenu, type ContextMenuProps } from "./ContextMenu";

function renderMenu(props: Partial<ContextMenuProps> = {}, onSelect = vi.fn()) {
  render(
    <ContextMenu trigger={<div data-testid="region">Canvas</div>} label="Canvas actions" {...props}>
      <MenuItem onSelect={onSelect}>Cut</MenuItem>
      <MenuItem disabled>Copy</MenuItem>
      <MenuItem onSelect={onSelect}>Paste</MenuItem>
      <MenuSub label="Arrange">
        <MenuItem onSelect={onSelect}>Front</MenuItem>
      </MenuSub>
    </ContextMenu>,
  );
  return onSelect;
}

const region = () => screen.getByTestId("region");

describe("ContextMenu", () => {
  it("opens at the pointer on right-click and focuses the first item", () => {
    renderMenu();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    fireEvent.contextMenu(region(), { clientX: 120, clientY: 80 });
    expect(screen.getByRole("menu", { name: "Canvas actions" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Cut" })).toHaveFocus();
    const anchor = document.querySelector<HTMLElement>(".mild-context-menu__anchor");
    expect(anchor?.style.left).toBe("120px");
    expect(anchor?.style.top).toBe("80px");
  });

  it("prevents the browser's own menu", () => {
    renderMenu();
    expect(fireEvent.contextMenu(region())).toBe(false);
  });

  it.each([
    ["Shift+F10", "{Shift>}{F10}{/Shift}"],
    ["the Menu key", "{ContextMenu}"],
  ])("opens with %s from the keyboard", async (_name, keys) => {
    const user = userEvent.setup();
    renderMenu();
    await user.tab();
    expect(region()).toHaveFocus();
    await user.keyboard(keys);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("ignores other keys", async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.tab();
    await user.keyboard("{F10}a");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("choosing an item calls onSelect, closes the menu and returns focus to the region", async () => {
    const user = userEvent.setup();
    const onSelect = renderMenu();
    fireEvent.contextMenu(region());
    await user.click(screen.getByRole("menuitem", { name: "Paste" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(region()).toHaveFocus();
  });

  it("Escape closes it; a submenu closes first", async () => {
    const user = userEvent.setup();
    renderMenu();
    fireEvent.contextMenu(region());
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Front" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("menuitem", { name: "Arrange" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(region()).toHaveFocus();
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    renderMenu();
    fireEvent.contextMenu(region());
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("a second right-click moves the menu to the new point", () => {
    renderMenu();
    fireEvent.contextMenu(region(), { clientX: 10, clientY: 10 });
    fireEvent.contextMenu(region(), { clientX: 50, clientY: 60 });
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    const anchor = document.querySelector<HTMLElement>(".mild-context-menu__anchor");
    expect(anchor?.style.left).toBe("50px");
  });

  it("does nothing when disabled, so the browser's menu shows", () => {
    renderMenu({ disabled: true });
    expect(fireEvent.contextMenu(region())).toBe(true);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("works controlled", () => {
    const onOpenChange = vi.fn();
    renderMenu({ open: false, onOpenChange });
    fireEvent.contextMenu(region());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("keeps a tabIndex the region already has", () => {
    render(
      <ContextMenu trigger={<div data-testid="region" tabIndex={-1} />}>
        <MenuItem>Cut</MenuItem>
      </ContextMenu>,
    );
    expect(region()).toHaveAttribute("tabindex", "-1");
  });

  it("has no serious axe violation while open", async () => {
    renderMenu();
    fireEvent.contextMenu(region());
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});
