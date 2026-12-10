import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "./Combobox";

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
  return id ? document.getElementById(id)?.textContent : null;
};

describe("Combobox: the WAI-ARIA combobox pattern (list autocomplete)", () => {
  it("roles, states and properties: combobox -> listbox -> options", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Fruit" options={FRUITS} />);
    const listbox = screen.getByRole("listbox", { hidden: true });
    // The combobox role is on the text input itself (ARIA 1.2), with list autocomplete.
    expect(input().tagName).toBe("INPUT");
    expect(input()).toHaveAttribute("aria-autocomplete", "list");
    expect(input()).toHaveAttribute("aria-controls", listbox.id);
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(listbox).toHaveAccessibleName("Fruit");
    await user.click(input());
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
    render(<Combobox aria-label="Fruit" options={FRUITS} />);
    act(() => input().focus());
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveFocus();
    expect(activeText()).toBe("Apple");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(activeText()).toBe("Crème fraîche");
    // Disabled options are skipped; no wrapping.
    await user.keyboard("{ArrowDown}");
    expect(activeText()).toBe("Crème fraîche");
    expect(input()).toHaveFocus();
    // Home and End stay the input's (the caret).
    await user.keyboard("{Home}");
    expect(activeText()).toBe("Crème fraîche");
  });

  it("filters as you type: words, any case, accents, keywords; an empty list says so", async () => {
    const user = userEvent.setup();
    const onInputValueChange = vi.fn();
    render(
      <Combobox
        aria-label="Fruit"
        options={FRUITS}
        onInputValueChange={onInputValueChange}
        emptyMessage="Nothing like that"
        ui={{ empty: "e" }}
      />,
    );
    await user.type(input(), "CREME");
    expect(onInputValueChange).toHaveBeenLastCalledWith("CREME");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Crème fraîche",
    ]);
    await user.clear(input());
    await user.type(input(), "plant");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Banana"]);
    await user.type(input(), "x");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("Nothing like that");
    expect(screen.getByRole("status")).toHaveClass("e");
  });

  it("a click on an option picks it and keeps focus; the trigger toggles the list", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <Combobox aria-label="Fruit" options={FRUITS} onValueChange={onValueChange} name="fruit" />,
    );
    const trigger = container.querySelector<HTMLButtonElement>(".mild-combobox__trigger")!;
    await user.click(trigger);
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(input()).toHaveFocus();
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onValueChange).toHaveBeenLastCalledWith("banana");
    expect(input()).toHaveValue("Banana");
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector('input[name="fruit"]')).toHaveValue("banana");
    // Picking the same option again changes nothing.
    await user.click(trigger);
    expect(activeText()).toBe("Banana");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("leaving the field: a typed label picks it, other text goes back, empty clears", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <Combobox
          aria-label="Fruit"
          options={FRUITS}
          defaultValue="apple"
          onValueChange={onValueChange}
        />
        <button type="button">After</button>
      </>,
    );
    await user.clear(input());
    await user.type(input(), "banana");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("banana");
    expect(input()).toHaveValue("Banana");
    await user.clear(input());
    await user.type(input(), "kiwi");
    await user.tab();
    expect(input()).toHaveValue("Banana");
    await user.clear(input());
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await user.click(input());
    await user.tab();
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("allowCustomValue: leaving keeps the text as the value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <Combobox
          aria-label="Fruit"
          options={FRUITS}
          allowCustomValue
          onValueChange={onValueChange}
        />
        <button type="button">After</button>
      </>,
    );
    await user.type(input(), "kiwi");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("kiwi");
    await user.clear(input());
    await user.type(input(), "apricot{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("apricot");
    expect(input()).toHaveValue("Apricot");
  });

  it("controlled: a value from the parent shows its label; open can be controlled", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Combobox
        aria-label="Fruit"
        options={FRUITS}
        value="banana"
        open={false}
        onOpenChange={onOpenChange}
      />,
    );
    expect(input()).toHaveValue("Banana");
    rerender(<Combobox aria-label="Fruit" options={FRUITS} value="kiwi" open />);
    // Not an option and not free text: nothing to show.
    expect(input()).toHaveValue("");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    rerender(<Combobox aria-label="Fruit" options={FRUITS} value="kiwi" allowCustomValue open />);
    rerender(<Combobox aria-label="Fruit" options={FRUITS} value={null} allowCustomValue open />);
    expect(input()).toHaveValue("");
  });

  it("disabled and read-only stay closed; ref, className, ui and handlers", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const { rerender, container } = render(
      <Combobox
        ref={ref}
        aria-label="Fruit"
        options={FRUITS}
        readOnly
        className="mine"
        listLabel="Fruits to pick"
        onChange={onChange}
        onBlur={onBlur}
        ui={{ root: "r", trigger: "t", content: "c", listbox: "l", option: "o", group: "g" }}
      />,
    );
    expect(ref.current).toBe(input());
    expect(input()).toHaveClass("mild-combobox__input", "mine");
    expect(container.firstElementChild).toHaveClass("r");
    expect(container.querySelector(".mild-combobox__trigger")).toHaveClass("t");
    expect(container.querySelector(".mild-combobox__content")).toHaveClass("c");
    expect(screen.getByRole("listbox", { hidden: true })).toHaveClass("l");
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Fruits to pick");
    expect(screen.getAllByRole("option", { hidden: true })[0]).toHaveClass("o");
    expect(screen.getByRole("group", { hidden: true })).toHaveClass("g");
    act(() => input().focus());
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-expanded", "false");
    rerender(<Combobox aria-label="Fruit" options={FRUITS} onChange={onChange} onBlur={onBlur} />);
    await user.type(input(), "a");
    fireEvent.blur(input());
    expect(onChange).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    rerender(<Combobox options={FRUITS} />);
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Suggestions");
  });
});
