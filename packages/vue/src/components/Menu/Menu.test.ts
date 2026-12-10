import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen, within } from "@testing-library/vue";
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
} from "./index";
import { Button } from "../Button";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";
import { menuCases } from "@mild-ui/test-cases/menu";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(menuCases, rendererFor(menuCases));

interface ExampleOptions {
  props?: Record<string, unknown>;
  onSelect?: (name: string) => void;
  grid?: boolean;
  onGridChange?: (checked: boolean) => void;
  size?: string;
  onSizeChange?: (size: string) => void;
}

function example(options: ExampleOptions = {}) {
  const select = (name: string) => () => options.onSelect?.(name);
  return defineComponent({
    setup: () => () => [
      h(Menu, options.props ?? {}, () => [
        h(MenuTrigger, () => h(Button, () => "Actions")),
        h(MenuContent, { class: "custom" }, () => [
          h(MenuLabel, () => "File"),
          h(MenuItem, { shortcut: "F2", onSelect: select("rename") }, () => "Rename"),
          h(MenuItem, { textValue: "Copy", inset: true, onSelect: select("copy") }, () => "⧉ Copy"),
          h(MenuSub, () => [
            h(MenuSubTrigger, () => "Share"),
            h(MenuSubContent, () => h(MenuItem, { onSelect: select("email") }, () => "Email")),
          ]),
          h(MenuSub, () => [
            h(MenuSubTrigger, { disabled: true, textValue: "Archive" }, () => "Archive"),
            h(MenuSubContent, () => h(MenuItem, () => "Old")),
          ]),
          h(MenuSeparator),
          h(MenuGroup, { label: "View" }, () => [
            h(
              MenuCheckboxItem,
              { checked: options.grid, "onUpdate:checked": options.onGridChange },
              () => "Show grid",
            ),
            h(MenuCheckboxItem, { disabled: true }, () => "Locked"),
          ]),
          h(
            MenuRadioGroup,
            {
              label: "Size",
              modelValue: options.size,
              "onUpdate:modelValue": options.onSizeChange,
            },
            () => [
              h(MenuRadioItem, { value: "small" }, () => "Small"),
              h(MenuRadioItem, { value: "large" }, () => "Large"),
              h(MenuRadioItem, { value: "huge", disabled: true }, () => "Huge"),
            ],
          ),
          h(
            MenuItem,
            { destructive: true, disabled: true, onSelect: select("delete") },
            () => "Delete",
          ),
        ]),
      ]),
      h("button", { type: "button" }, "After"),
    ],
  });
}

const trigger = () => screen.getByRole("button", { name: "Actions" });
const item = (name: string) => screen.getByRole("menuitem", { name });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("Menu: structure", () => {
  it("renders a hidden menu in the body, named by its button", async () => {
    render(example());
    await settle();
    const menu = document.getElementById(trigger().getAttribute("aria-controls")!)!;
    expect(menu).toHaveAttribute("role", "menu");
    expect(menu).toHaveAttribute("hidden");
    expect(menu).toHaveAttribute("aria-labelledby", trigger().id);
    expect(menu).toHaveClass("mild-menu", "custom");
    expect(menu.parentElement).toBe(document.body);
  });

  it("renders labels, groups, separators, shortcuts and indicators", async () => {
    render(example({ props: { defaultOpen: true }, grid: true, size: "large" }));
    await settle();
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
    const large = screen.getByRole("menuitemradio", { name: "Large" });
    expect(large).toHaveAttribute("aria-checked", "true");
    expect(large.querySelector("svg")).not.toBeNull();
    expect(item("Archive")).toHaveAttribute("aria-disabled", "true");
    const share = item("Share");
    const sub = document.getElementById(share.getAttribute("aria-controls")!)!;
    expect(sub).toHaveAttribute("role", "menu");
    expect(sub).toHaveAttribute("aria-labelledby", share.id);
    expect(sub).toHaveAttribute("hidden");
  });

  it("a group takes its label from a slot too", async () => {
    const first = render(
      h(MenuGroup, null, { label: () => "Slot label", default: () => h(MenuItem, () => "a") }),
    );
    await settle();
    expect(screen.getByRole("group", { name: "Slot label" })).toBeInTheDocument();
    // Each test app numbers its ids from zero: unmount before rendering another.
    first.unmount();
    render(
      h(MenuRadioGroup, null, {
        label: () => "Radio label",
        default: () => h(MenuRadioItem, { value: "a" }, () => "a"),
      }),
    );
    await settle();
    expect(screen.getByRole("group", { name: "Radio label" })).toBeInTheDocument();
  });
});

describe("Menu: content id", () => {
  it("an id given to the menu does not replace the one the button's aria-controls names", async () => {
    render(
      defineComponent({
        setup: () => () =>
          h(Menu, () => [
            h(MenuTrigger, () => h(Button, () => "Actions")),
            h(MenuContent, { id: "mine", "data-testid": "menu" }, () =>
              h(MenuItem, () => "Rename"),
            ),
          ]),
      }),
    );
    await settle();
    const menu = screen.getByTestId("menu");
    expect(menu.id).not.toBe("mine");
    expect(trigger()).toHaveAttribute("aria-controls", menu.id);
  });
});

describe("Menu: selection", () => {
  it("clicking an item selects it and closes the menu, focus back on the button", async () => {
    const onSelect = vi.fn();
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(example({ onSelect, props: { "onUpdate:open": onUpdate } }));
    await settle();
    await user.click(trigger());
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(item("Rename")).toHaveFocus();
    await user.click(item("⧉ Copy"));
    await settle();
    expect(onSelect).toHaveBeenCalledWith("copy");
    expect(onUpdate).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("checkbox and radio items report their change and keep the menu open", async () => {
    const onGridChange = vi.fn();
    const onSizeChange = vi.fn();
    const user = userEvent.setup();
    render(
      example({
        props: { defaultOpen: true },
        grid: false,
        onGridChange,
        size: "small",
        onSizeChange,
      }),
    );
    await settle();
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Show grid" }));
    expect(onGridChange).toHaveBeenCalledWith(true);
    await user.click(screen.getByRole("menuitemradio", { name: "Large" }));
    expect(onSizeChange).toHaveBeenCalledWith("large");
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("disabled items do nothing", async () => {
    const onSelect = vi.fn();
    const onSizeChange = vi.fn();
    render(example({ props: { defaultOpen: true }, onSelect, size: "small", onSizeChange }));
    await settle();
    await fireEvent.click(item("Delete"));
    await fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Locked" }));
    await fireEvent.click(screen.getByRole("menuitemradio", { name: "Huge" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSizeChange).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("a click listener can prevent the selection", async () => {
    const onSelect = vi.fn();
    const prevent = (event: MouseEvent) => event.preventDefault();
    render(
      h(Menu, { defaultOpen: true }, () => [
        h(MenuTrigger, () => h(Button, () => "Actions")),
        h(MenuContent, { "aria-label": "Things" }, () => [
          h(MenuItem, { onClick: prevent, onSelect }, () => "Guarded"),
          h(MenuCheckboxItem, { onClick: prevent }, () => "Guarded box"),
          h(MenuRadioGroup, { defaultValue: "a" }, () =>
            h(MenuRadioItem, { value: "b", onClick: prevent }, () => "Guarded radio"),
          ),
        ]),
      ]),
    );
    await settle();
    await fireEvent.click(item("Guarded"));
    await fireEvent.click(screen.getByRole("menuitemcheckbox"));
    await fireEvent.click(screen.getByRole("menuitemradio"));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitemcheckbox")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitemradio")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menu", { name: "Things" })).not.toHaveAttribute("aria-labelledby");
  });

  it("uncontrolled checkbox and radio items keep their own state", async () => {
    const user = userEvent.setup();
    render(example({ props: { defaultOpen: true } }));
    await settle();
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
    render(example({ onSelect }));
    await settle();
    trigger().focus();
    await user.keyboard("{ArrowDown}");
    await settle();
    expect(item("Rename")).toHaveFocus();
    await user.keyboard("c");
    expect(item("⧉ Copy")).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(item("Email")).toHaveFocus();
    expect(item("Share")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Enter}");
    await settle();
    expect(onSelect).toHaveBeenCalledWith("email");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("hovering the submenu item opens it", async () => {
    const user = userEvent.setup();
    render(example({ props: { defaultOpen: true } }));
    await settle();
    await user.hover(item("Share"));
    expect(screen.getByRole("menu", { name: "Share" })).toBeVisible();
    await user.hover(item("Rename"));
    expect(screen.queryByRole("menu", { name: "Share" })).toBeNull();
  });

  it("with loop off, the arrows stop at the ends", async () => {
    const user = userEvent.setup();
    render(example({ props: { loop: false, placement: "top-end" } }));
    await settle();
    trigger().focus();
    await user.keyboard("{Enter}");
    await settle();
    await user.keyboard("{ArrowUp}");
    expect(item("Rename")).toHaveFocus();
  });

  it("follows v-model:open; a parent that ignores the change keeps it closed", async () => {
    const open = ref(false);
    const user = userEvent.setup();
    render(defineComponent({ setup: () => () => h(example({ props: { open: open.value } })) }));
    await settle();
    await user.click(trigger());
    await settle();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    open.value = true;
    await settle();
    expect(screen.getByRole("menu")).toBeVisible();
  });

  it("inside a dialog, Escape closes the submenu, then the menu, then the dialog", async () => {
    const onDialog = vi.fn();
    const user = userEvent.setup();
    render(
      h(Dialog, { open: true, "onUpdate:open": onDialog }, () =>
        h(DialogContent, () => [h(DialogTitle, () => "Settings"), h(example())]),
      ),
    );
    await settle();
    await user.click(trigger());
    await settle();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
    expect(item("Email")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(item("Share")).toHaveFocus();
    await user.keyboard("{Escape}");
    await settle();
    expect(trigger()).toHaveFocus();
    expect(onDialog).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onDialog).toHaveBeenCalledWith(false);
  });
});

describe("Menu: parts outside a menu", () => {
  it("throw helpful errors", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(MenuContent))).toThrow("<MenuContent> must be rendered inside <Menu>");
    expect(() => render(h(MenuSubTrigger))).toThrow("<MenuSubTrigger> must be rendered inside");
    expect(() => render(h(MenuRadioItem, { value: "a" }))).toThrow(
      "<MenuRadioItem> must be rendered inside <MenuRadioGroup>",
    );
    expect(() => render(h(Menu, () => h(MenuTrigger)))).toThrow("exactly one child");
    warn.mockRestore();
  });
});
