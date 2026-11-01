import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { MultiSelectOption } from "../../types";
import { MultiSelect, type MultiSelectProps } from "./MultiSelect";

const FRUIT: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "pineapple", label: "Pineapple" },
];

function renderSelect(props: Partial<MultiSelectProps> = {}) {
  return render(<MultiSelect options={FRUIT} aria-label="Fruit" {...props} />);
}
const input = () => screen.getByRole("combobox", { name: "Fruit" });
const chips = () =>
  screen
    .queryAllByRole("button")
    .map((button) => button.getAttribute("aria-label"))
    .filter((label) => label?.startsWith("Remove"));

describe("MultiSelect", () => {
  it("opens while typing, filters and announces the count", async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.type(input(), "apple");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Apple",
      "Pineapple",
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("2 results available");
  });

  it("toggles options with Arrow and Enter and keeps the list open", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ onValueChange });
    await user.click(input());
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["apple", "cherry"]);
    expect(chips()).toEqual(["Remove Apple", "Remove Cherry"]);
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    expect(input()).toHaveFocus();
  });

  it("deselects an option picked again", async () => {
    const user = userEvent.setup();
    renderSelect({ defaultValue: ["apple"], defaultOpen: true });
    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(chips()).toEqual([]);
  });

  it("clears the typed text after a pick", async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.type(input(), "che");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input()).toHaveValue("");
    expect(chips()).toEqual(["Remove Cherry"]);
  });

  it("removes the last chip with Backspace in the empty field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ defaultValue: ["apple", "cherry"], onValueChange });
    await user.click(input());
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("keeps the chips when Backspace edits typed text", async () => {
    const user = userEvent.setup();
    renderSelect({ defaultValue: ["apple"] });
    await user.type(input(), "ab{Backspace}");
    expect(input()).toHaveValue("a");
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("removes a chip with its close button", async () => {
    const user = userEvent.setup();
    renderSelect({ defaultValue: ["apple", "cherry"] });
    await user.click(screen.getByRole("button", { name: "Remove Apple" }));
    expect(chips()).toEqual(["Remove Cherry"]);
  });

  it("disables the other options once max is reached", async () => {
    const user = userEvent.setup();
    renderSelect({ max: 1, defaultValue: ["apple"], defaultOpen: true });
    expect(screen.getByRole("option", { name: "Cherry" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Apple" })).not.toHaveAttribute("aria-disabled");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("closes after a pick with closeOnSelect", async () => {
    const user = userEvent.setup();
    renderSelect({ closeOnSelect: true });
    await user.click(input());
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes on Escape and keeps focus in the input", async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.click(input());
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it("toggles the list with the chevron button", async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports async options: no filtering, loading and error messages", async () => {
    const onInputChange = vi.fn();
    const { rerender } = render(
      <MultiSelect
        aria-label="Fruit"
        options={[]}
        filter={null}
        loading
        defaultOpen
        onInputChange={onInputChange}
      />,
    );
    const statusText = () => document.querySelector(".mild-combobox__status")?.textContent;
    expect(statusText()).toBe("Loading…");
    rerender(<MultiSelect aria-label="Fruit" options={[]} filter={null} error defaultOpen />);
    expect(statusText()).toBe("Could not load the options");
    rerender(<MultiSelect aria-label="Fruit" options={FRUIT} filter={null} defaultOpen />);
    await userEvent.setup().type(input(), "zzz");
    expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length);
  });

  it("keeps the label of a selected option after the options were replaced", () => {
    const { rerender } = render(
      <MultiSelect aria-label="Fruit" options={FRUIT} defaultValue={["cherry"]} />,
    );
    rerender(<MultiSelect aria-label="Fruit" options={[]} defaultValue={["cherry"]} />);
    expect(screen.getByRole("button", { name: "Remove Cherry" })).toBeInTheDocument();
  });

  it("shows the raw value for a selected value without a known option", () => {
    renderSelect({ defaultValue: ["ghost"] });
    expect(screen.getByRole("button", { name: "Remove ghost" })).toBeInTheDocument();
  });

  it("submits one hidden input per value", () => {
    const { container } = renderSelect({ name: "fruit", defaultValue: ["apple", "cherry"] });
    const hidden = container.querySelectorAll<HTMLInputElement>('input[type="hidden"]');
    expect([...hidden].map((field) => field.value)).toEqual(["apple", "cherry"]);
  });

  it("works controlled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ value: ["apple"], onValueChange, defaultOpen: true });
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(onValueChange).toHaveBeenCalledWith(["apple", "cherry"]);
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("does not open or change when disabled", async () => {
    const user = userEvent.setup();
    renderSelect({ disabled: true, defaultValue: ["apple"], defaultOpen: true });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Apple" })).not.toBeInTheDocument();
    await user.click(input());
    expect(input()).toBeDisabled();
  });

  it("focuses the input when the field's empty area is pressed", async () => {
    const user = userEvent.setup();
    const { container } = renderSelect({ defaultValue: ["apple"] });
    await user.click(container.querySelector(".mild-multi-select") as HTMLElement);
    expect(input()).toHaveFocus();
  });

  itHasNoSeriousAxeViolations("MultiSelect", () => (
    <MultiSelect aria-label="Fruit" options={FRUIT} defaultValue={["apple"]} defaultOpen />
  ));
});
