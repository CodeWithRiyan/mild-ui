import { h, nextTick, ref } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { menuCases } from "@mild-ui/test-cases/menu";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { asComponent } from "../../test-utils/render";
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
} from "./index";

const actions = () => h("button", { type: "button" }, "Actions");
const settle = async () => {
  await nextTick();
  await nextTick();
};

runComponentCases(menuCases, (c) =>
  h(Menu, caseProps(c), {
    trigger: actions,
    default: () => [
      h(MenuItem, null, () => "Cut"),
      h(MenuItem, { disabled: true }, () => "Copy"),
      h(MenuItem, { variant: "danger" }, () => "Delete"),
    ],
  }),
);

function items(onSelect: () => void) {
  return [
    h(MenuLabel, null, () => "Edit"),
    h(MenuItem, { onSelect, shortcut: "Ctrl+X" }, () => "Cut"),
    h(MenuItem, { disabled: true, onSelect }, () => "Copy"),
    h(MenuSeparator),
    h(MenuItem, { variant: "danger", onSelect }, () => "Delete"),
    h(MenuSub, { label: "More" }, () => h(MenuItem, { onSelect }, () => "Export")),
  ];
}

async function mount(props: Record<string, unknown> = {}) {
  const onSelect = vi.fn();
  render(
    asComponent(() =>
      h(Menu, { label: "File", ...props }, { trigger: actions, default: () => items(onSelect) }),
    ),
  );
  await nextTick();
  return onSelect;
}

const trigger = () => screen.getByRole("button", { name: "Actions" });

describe("Menu", () => {
  it("opens on click, focuses the first item, and describes the popup on the trigger", async () => {
    const user = userEvent.setup();
    await mount();
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(trigger());
    await settle();
    const menu = screen.getByRole("menu", { name: "File" });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", menu.id);
    expect(screen.getByRole("menuitem", { name: /^Cut/ })).toHaveFocus();
  });

  it("choosing an item emits select, closes the menu and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onSelect = await mount();
    await user.click(trigger());
    await settle();
    await user.click(screen.getByRole("menuitem", { name: /^Cut/ }));
    await settle();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("a disabled item neither selects nor closes", async () => {
    const user = userEvent.setup();
    const onSelect = await mount();
    await user.click(trigger());
    await settle();
    await user.click(screen.getByRole("menuitem", { name: "Copy" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("closes on a press outside and toggles closed from the trigger", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(trigger());
    await settle();
    await user.click(document.body);
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(trigger());
    await settle();
    await user.click(trigger());
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("renders the shortcut hint, the label, the separator and the danger variant", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(trigger());
    await settle();
    expect(screen.getByRole("menuitem", { name: /Cut/ })).toHaveTextContent("Ctrl+X");
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveClass("mild-menu__item--danger");
    expect(screen.getByText("Edit")).toHaveClass("mild-menu__label");
  });

  it("works controlled and stays closed when disabled", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      asComponent(() =>
        h(
          Menu,
          { open: false, "onUpdate:open": onUpdate },
          { trigger: actions, default: () => [] },
        ),
      ),
    );
    await user.click(trigger());
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("stays closed when disabled", async () => {
    const user = userEvent.setup();
    await mount({ disabled: true });
    await user.click(trigger());
    await user.type(trigger(), "{ArrowDown}");
    await settle();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens a submenu by click and selecting inside it closes everything", async () => {
    const user = userEvent.setup();
    const onSelect = await mount();
    await user.click(trigger());
    await settle();
    const more = screen.getByRole("menuitem", { name: "More" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    await user.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("menuitem", { name: "Export" }));
    await settle();
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("has no serious axe violation while open, with the submenu closed or open", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(trigger());
    await settle();
    expect(await seriousAxeViolations(document.body)).toEqual([]);
    await user.click(screen.getByRole("menuitem", { name: "More" }));
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});

describe("Menu checkable items", () => {
  async function openWith(content: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
    render(
      asComponent(() => h(Menu, { defaultOpen: true }, { trigger: actions, default: content })),
    );
    await settle();
  }

  it("MenuCheckboxItem toggles, reports and keeps the menu open with keepOpen", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    await openWith(() => [
      h(MenuCheckboxItem, { keepOpen: true, "onUpdate:checked": onChange }, () => "Show grid"),
      h(MenuCheckboxItem, { checked: true, disabled: true }, () => "Locked"),
    ]);
    const grid = screen.getByRole("menuitemcheckbox", { name: "Show grid" });
    expect(grid).toHaveAttribute("aria-checked", "false");
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Locked" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("MenuCheckboxItem controlled follows the checked prop", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    await openWith(() =>
      h(MenuCheckboxItem, { checked: false, "onUpdate:checked": onChange }, () => "Show grid"),
    );
    await user.click(screen.getByRole("menuitemcheckbox"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("MenuRadioGroup selects one item at a time", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    await openWith(() =>
      h(MenuRadioGroup, { defaultValue: "name", onChange }, () => [
        h(MenuRadioItem, { value: "name", keepOpen: true }, () => "Name"),
        h(MenuRadioItem, { value: "date", keepOpen: true }, () => "Date"),
      ]),
    );
    const group = screen.getByRole("group");
    expect(within(group).getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(group).getByRole("menuitemradio", { name: "Date" }));
    expect(onChange).toHaveBeenCalledWith("date");
    expect(within(group).getByRole("menuitemradio", { name: "Date" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(within(group).getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("MenuRadioGroup controlled follows modelValue; a radio item needs a group", async () => {
    const user = userEvent.setup();
    const value = ref("name");
    await openWith(() =>
      h(MenuRadioGroup, { modelValue: value.value }, () => [
        h(MenuRadioItem, { value: "name" }, () => "Name"),
        h(MenuRadioItem, { value: "date", disabled: true }, () => "Date"),
      ]),
    );
    await user.click(screen.getByRole("menuitemradio", { name: "Date" }));
    expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(() => render(asComponent(() => h(MenuRadioItem, { value: "x" })))).toThrow(
      /MenuRadioGroup/,
    );
    warn.mockRestore();
  });
});
