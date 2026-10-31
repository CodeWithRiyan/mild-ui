import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { asComponent } from "../../test-utils/render";
import { Menu, MenuCheckboxItem, MenuItem, MenuRadioGroup, MenuRadioItem } from "./index";

async function open(content: () => unknown) {
  render(
    asComponent(() =>
      h(
        Menu,
        { defaultOpen: true },
        { trigger: () => h("button", "Open"), default: content as never },
      ),
    ),
  );
  await nextTick();
  await nextTick();
}

describe("menu item parts", () => {
  it("MenuItem ignores a click while disabled and fills the shortcut slot", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    await open(() => [
      h(MenuItem, { disabled: true, onSelect }, () => "Off"),
      h(MenuItem, { onSelect }, { default: () => "Cut", shortcut: () => h("kbd", "X") }),
    ]);
    await user.click(screen.getByRole("menuitem", { name: "Off" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByText("X").tagName).toBe("KBD");
  });

  it("MenuItem shows a shortcut given as a prop, and a radio item ignores clicks while disabled", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await open(() => [
      h(MenuItem, { shortcut: "Ctrl+X", keepOpen: true, variant: "danger" }, () => "Cut"),
      h(MenuRadioGroup, { "onUpdate:modelValue": onUpdate }, () =>
        h(MenuRadioItem, { value: "a", disabled: true }, () => "A"),
      ),
    ]);
    expect(screen.getByRole("menuitem", { name: /Cut/ })).toHaveTextContent("Ctrl+X");
    await user.click(screen.getByRole("menuitemradio"));
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("MenuCheckboxItem starts from defaultChecked, shows a shortcut and shows the danger variant", async () => {
    await open(() =>
      h(
        MenuCheckboxItem,
        { defaultChecked: true, variant: "danger", shortcut: "Ctrl+B" },
        () => "Bold",
      ),
    );
    const item = screen.getByRole("menuitemcheckbox", { name: /Bold/ });
    expect(item).toHaveAttribute("aria-checked", "true");
    expect(item).toHaveClass("mild-menu__item--danger");
    expect(item).toHaveTextContent("Ctrl+B");
  });

  it("MenuCheckboxItem ignores a click while disabled and fills the shortcut slot", async () => {
    const user = userEvent.setup();
    await open(() =>
      h(
        MenuCheckboxItem,
        { disabled: true },
        { default: () => "Bold", shortcut: () => h("kbd", "B") },
      ),
    );
    await user.click(screen.getByRole("menuitemcheckbox"));
    expect(screen.getByRole("menuitemcheckbox")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText("B").tagName).toBe("KBD");
  });

  it("MenuRadioGroup reports through v-model and MenuRadioItem shows its extras", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await open(() =>
      h(MenuRadioGroup, { modelValue: "a", "onUpdate:modelValue": onUpdate }, () => [
        h(
          MenuRadioItem,
          { value: "a", variant: "danger", shortcut: "1", keepOpen: true },
          () => "A",
        ),
        h(
          MenuRadioItem,
          { value: "b", keepOpen: true },
          { default: () => "B", shortcut: () => h("kbd", "2") },
        ),
      ]),
    );
    await user.click(screen.getByRole("menuitemradio", { name: /B/ }));
    expect(onUpdate).toHaveBeenCalledWith("b");
    expect(screen.getByRole("menuitemradio", { name: /A/ })).toHaveClass("mild-menu__item--danger");
    expect(screen.getByText("2").tagName).toBe("KBD");
  });
});
