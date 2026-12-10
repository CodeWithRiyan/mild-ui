import { h, nextTick } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "./index";
import { MenuItem } from "../Menu";
import { Menu } from "../Menu";
import { contextMenuCases } from "@mild-ui/test-cases/context-menu";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(contextMenuCases, rendererFor(contextMenuCases));

function example(onUpdate?: (open: boolean) => void, onRename?: () => void) {
  return h(ContextMenu, { "onUpdate:open": onUpdate }, () => [
    h(ContextMenuTrigger, { outlined: true, "data-testid": "area" }, () =>
      h("button", { type: "button" }, "Project.txt"),
    ),
    h(ContextMenuContent, { "aria-label": "File actions" }, () => [
      h(MenuItem, { onSelect: onRename }, () => "Rename"),
      h(MenuItem, () => "Delete"),
    ]),
  ]);
}

const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("ContextMenu", () => {
  it("renders the area, and the menu hidden with the context-menu surface", async () => {
    render(example());
    await settle();
    expect(screen.getByTestId("area")).toHaveClass(
      "mild-context-menu-trigger",
      "mild-context-menu-trigger--outlined",
    );
    const menu = document.querySelector("[role=menu]")!;
    expect(menu).toHaveClass("mild-menu", "mild-context-menu");
    expect(menu).toHaveAttribute("hidden");
    expect(menu).not.toHaveAttribute("aria-labelledby");
  });

  it("a right click opens the menu at the pointer on its first item", async () => {
    const onUpdate = vi.fn();
    render(example(onUpdate));
    await settle();
    await fireEvent.contextMenu(screen.getByRole("button", { name: "Project.txt" }), {
      clientX: 150,
      clientY: 90,
    });
    await settle();
    const menu = screen.getByRole("menu", { name: "File actions" });
    expect(menu.style.left).toBe("150px");
    expect(menu.style.top).toBe("90px");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    expect(onUpdate).toHaveBeenLastCalledWith(true);
  });

  it("the menu key opens it; Enter selects; focus goes back to the element", async () => {
    const onRename = vi.fn();
    const user = userEvent.setup();
    render(example(undefined, onRename));
    await settle();
    const file = screen.getByRole("button", { name: "Project.txt" });
    file.focus();
    await user.keyboard("{ContextMenu}");
    await settle();
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await settle();
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(file).toHaveFocus();
  });

  it("throws a helpful error when the trigger is used outside a context menu", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(ContextMenuTrigger))).toThrow("must be rendered inside <Menu>");
    expect(() => render(h(Menu, () => h(ContextMenuTrigger)))).toThrow(
      "<ContextMenuTrigger> must be rendered inside <ContextMenu>",
    );
    warn.mockRestore();
  });
});
