import { h, nextTick } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./index";
import { comboboxCases } from "@mild-ui/test-cases/combobox";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(comboboxCases, rendererFor(comboboxCases));

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "apricot", label: "Apricot" },
  { value: "banana", label: "Banana", keywords: ["plantain"] },
  { value: "creme", label: "Crème fraîche", group: "Dairy" },
  { value: "durian", label: "Durian", disabled: true },
];

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const activeText = () => {
  const id = input().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent?.trim() : null;
};
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("Combobox: the WAI-ARIA combobox pattern (list autocomplete)", () => {
  it("roles, states and properties: combobox -> listbox -> options", async () => {
    const user = userEvent.setup();
    render(Combobox, { props: { options: FRUITS }, attrs: { "aria-label": "Fruit" } });
    await settle();
    const listbox = screen.getByRole("listbox", { hidden: true });
    expect(input().tagName).toBe("INPUT");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(input()).toHaveAttribute("aria-controls", listbox.id);
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(listbox).toHaveAccessibleName("Fruit");
    await user.click(input());
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeVisible();
    for (const option of within(screen.getByRole("listbox")).getAllByRole("option")) {
      expect(option).toHaveAttribute("aria-selected");
      expect(option.id).not.toBe("");
    }
    expect(screen.getByRole("group", { name: "Dairy" })).toBeInTheDocument();
  });

  it("DOM focus never leaves the input: the active option is its aria-activedescendant", async () => {
    const user = userEvent.setup();
    render(Combobox, { props: { options: FRUITS }, attrs: { "aria-label": "Fruit" } });
    await settle();
    input().focus();
    await user.keyboard("{ArrowDown}");
    await settle();
    expect(input()).toHaveFocus();
    expect(activeText()).toBe("Apple");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(activeText()).toBe("Crème fraîche");
    await user.keyboard("{ArrowDown}");
    expect(activeText()).toBe("Crème fraîche");
    expect(input()).toHaveFocus();
    await user.keyboard("{Home}");
    expect(activeText()).toBe("Crème fraîche");
  });

  it("filters as you type: words, any case, accents, keywords; an empty list says so", async () => {
    const user = userEvent.setup();
    const onInputValueChange = vi.fn();
    render(Combobox, {
      props: {
        options: FRUITS,
        emptyMessage: "Nothing like that",
        ui: { empty: "e" },
        onInputValueChange,
      },
      attrs: { "aria-label": "Fruit" },
    });
    await settle();
    await user.type(input(), "CREME");
    await settle();
    expect(onInputValueChange).toHaveBeenLastCalledWith("CREME");
    expect(screen.getAllByRole("option").map((option) => option.textContent?.trim())).toEqual([
      "Crème fraîche",
    ]);
    await user.clear(input());
    await user.type(input(), "plant");
    await settle();
    expect(screen.getAllByRole("option").map((option) => option.textContent?.trim())).toEqual([
      "Banana",
    ]);
    await user.type(input(), "x");
    await settle();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("Nothing like that");
    expect(screen.getByRole("status")).toHaveClass("e");
  });

  it("a click on an option picks it and keeps focus; the trigger toggles the list", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container } = render(Combobox, {
      props: { options: FRUITS, name: "fruit", "onUpdate:modelValue": onUpdate },
      attrs: { "aria-label": "Fruit" },
    });
    await settle();
    const trigger = container.querySelector<HTMLButtonElement>(".mild-combobox__trigger")!;
    await user.click(trigger);
    await settle();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveFocus();
    await user.click(screen.getByRole("option", { name: "Banana" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("banana");
    expect(input()).toHaveValue("Banana");
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector('input[name="fruit"]')).toHaveValue("banana");
    await user.click(trigger);
    await settle();
    expect(activeText()).toBe("Banana");
    await user.keyboard("{Enter}");
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it("leaving the field: a typed label picks it, other text goes back, empty clears", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render({
      setup: () => () => [
        h(Combobox, {
          options: FRUITS,
          defaultValue: "apple",
          "aria-label": "Fruit",
          "onUpdate:modelValue": onUpdate,
        }),
        h("button", { type: "button" }, "After"),
      ],
    });
    await settle();
    await user.clear(input());
    await user.type(input(), "banana");
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("banana");
    expect(input()).toHaveValue("Banana");
    await user.clear(input());
    await user.type(input(), "kiwi");
    await user.tab();
    await settle();
    expect(input()).toHaveValue("Banana");
    await user.clear(input());
    await user.tab();
    expect(onUpdate).toHaveBeenLastCalledWith(null);
    await user.click(input());
    await user.tab();
    expect(onUpdate).toHaveBeenCalledTimes(2);
  });

  it("allowCustomValue: leaving keeps the text as the value; Enter on a label picks it", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render({
      setup: () => () => [
        h(Combobox, {
          options: FRUITS,
          allowCustomValue: true,
          "aria-label": "Fruit",
          "onUpdate:modelValue": onUpdate,
        }),
        h("button", { type: "button" }, "After"),
      ],
    });
    await settle();
    await user.type(input(), "kiwi");
    await user.tab();
    expect(onUpdate).toHaveBeenLastCalledWith("kiwi");
    await user.clear(input());
    await user.type(input(), "apricot{Enter}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("apricot");
    expect(input()).toHaveValue("Apricot");
  });

  it("controlled: a value from the parent shows its label; open can be controlled", async () => {
    const { rerender } = render(Combobox, {
      props: { options: FRUITS, modelValue: "banana", open: false },
      attrs: { "aria-label": "Fruit" },
    });
    await settle();
    expect(input()).toHaveValue("Banana");
    await rerender({ modelValue: "kiwi", open: true });
    await settle();
    expect(input()).toHaveValue("");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    await rerender({ allowCustomValue: true, modelValue: null });
    await settle();
    expect(input()).toHaveValue("");
  });

  it("read-only stays closed; class and ui", async () => {
    const user = userEvent.setup();
    const { container } = render(Combobox, {
      props: {
        options: FRUITS,
        readOnly: true,
        listLabel: "Fruits to pick",
        ui: { root: "r", trigger: "t", content: "c", listbox: "l", option: "o", group: "g" },
      },
      attrs: { "aria-label": "Fruit", class: "mine" },
    });
    await settle();
    expect(input()).toHaveClass("mild-combobox__input", "mine");
    expect(container.querySelector(".mild-combobox")).toHaveClass("r");
    expect(container.querySelector(".mild-combobox__trigger")).toHaveClass("t");
    expect(container.querySelector(".mild-combobox__content")).toHaveClass("c");
    expect(screen.getByRole("listbox", { hidden: true })).toHaveClass("l");
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Fruits to pick");
    expect(screen.getAllByRole("option", { hidden: true })[0]).toHaveClass("o");
    expect(screen.getByRole("group", { hidden: true })).toHaveClass("g");
    input().focus();
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("without an aria-label the listbox is named Suggestions", async () => {
    render(Combobox, { props: { options: FRUITS } });
    await settle();
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Suggestions");
  });
});
