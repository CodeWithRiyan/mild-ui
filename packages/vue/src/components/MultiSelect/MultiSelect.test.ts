import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { multiSelectCases } from "@mild-ui/test-cases/multi-select";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { MultiSelect, type MultiSelectOption } from "./index";

const FRUIT: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana", disabled: true },
  { value: "cherry", label: "Cherry" },
  { value: "pineapple", label: "Pineapple" },
];

const select = (props: Record<string, unknown> = {}) =>
  h(MultiSelect, { options: FRUIT, "aria-label": "Fruit", ...props });
async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => select(props)));
  await nextTick();
  return view;
}
const input = () => screen.getByRole("combobox", { name: "Fruit" });
const chips = () =>
  screen
    .queryAllByRole("button")
    .map((button) => button.getAttribute("aria-label"))
    .filter((label) => label?.startsWith("Remove"));
const statusText = () => document.querySelector(".mild-combobox__status")?.textContent;

runComponentCases(multiSelectCases, (c) =>
  h(MultiSelect, {
    options: [
      { value: "apple", label: "Apple" },
      { value: "banana", label: "Banana" },
      { value: "cherry", label: "Cherry" },
    ],
    "aria-label": "Fruit",
    ...caseProps(c),
  }),
);

describe("MultiSelect", () => {
  it("opens while typing, filters and announces the count", async () => {
    const user = userEvent.setup();
    await mount();
    await user.type(input(), "apple");
    expect(input()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((o) => o.textContent?.trim())).toEqual([
      "Apple",
      "Pineapple",
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("2 results available");
  });

  it("toggles options with Arrow and Enter and keeps the list open", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ "onUpdate:modelValue": onUpdate });
    await user.click(input());
    await user.keyboard("{ArrowDown}{Enter}");
    await nextTick();
    expect(onUpdate).toHaveBeenLastCalledWith(["apple"]);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");
    await nextTick();
    expect(onUpdate).toHaveBeenLastCalledWith(["apple", "cherry"]);
    expect(chips()).toEqual(["Remove Apple", "Remove Cherry"]);
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    expect(input()).toHaveFocus();
  });

  it("deselects an option picked again", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: ["apple"], defaultOpen: true });
    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(chips()).toEqual([]);
  });

  it("clears the typed text after a pick", async () => {
    const user = userEvent.setup();
    await mount();
    await user.type(input(), "che");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(input()).toHaveValue("");
    expect(chips()).toEqual(["Remove Cherry"]);
  });

  it("removes the last chip with Backspace in the empty field", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ defaultValue: ["apple", "cherry"], "onUpdate:modelValue": onUpdate });
    await user.click(input());
    await user.keyboard("{Backspace}");
    expect(onUpdate).toHaveBeenLastCalledWith(["apple"]);
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("keeps the chips when Backspace edits typed text", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: ["apple"] });
    await user.type(input(), "ab{Backspace}");
    expect(input()).toHaveValue("a");
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("removes a chip with its close button", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: ["apple", "cherry"] });
    await user.click(screen.getByRole("button", { name: "Remove Apple" }));
    expect(chips()).toEqual(["Remove Cherry"]);
  });

  it("disables the other options once max is reached", async () => {
    const user = userEvent.setup();
    await mount({ max: 1, defaultValue: ["apple"], defaultOpen: true });
    expect(screen.getByRole("option", { name: "Cherry" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Apple" })).not.toHaveAttribute("aria-disabled");
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("closes after a pick with closeOnSelect, and on Escape", async () => {
    const user = userEvent.setup();
    await mount({ closeOnSelect: true });
    await user.click(input());
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it("toggles the list with the chevron button", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Toggle options" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports async options: no filtering, loading and error messages", async () => {
    await mount({ options: [], filter: null, loading: true, defaultOpen: true });
    await nextTick();
    expect(statusText()).toBe("Loading…");
  });

  it("shows the error message when loading failed", async () => {
    await mount({ options: [], filter: null, error: true, defaultOpen: true });
    await nextTick();
    expect(statusText()).toBe("Could not load the options");
  });

  it("does not filter when filter is null", async () => {
    const user = userEvent.setup();
    await mount({ filter: null });
    await user.type(input(), "zzz");
    expect(screen.getAllByRole("option")).toHaveLength(FRUIT.length);
  });

  it("shows the raw value for a selected value without a known option", async () => {
    await mount({ defaultValue: ["ghost"] });
    expect(screen.getByRole("button", { name: "Remove ghost" })).toBeInTheDocument();
  });

  it("submits one hidden input per value", async () => {
    const { container } = await mount({ name: "fruit", defaultValue: ["apple", "cherry"] });
    const hidden = container.querySelectorAll<HTMLInputElement>('input[type="hidden"]');
    expect([...hidden].map((field) => field.value)).toEqual(["apple", "cherry"]);
  });

  it("works controlled", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ modelValue: ["apple"], "onUpdate:modelValue": onUpdate, defaultOpen: true });
    await user.click(screen.getByRole("option", { name: "Cherry" }));
    expect(onUpdate).toHaveBeenCalledWith(["apple", "cherry"]);
    expect(chips()).toEqual(["Remove Apple"]);
  });

  it("does not open or change when disabled; class goes to the field", async () => {
    const user = userEvent.setup();
    const { container } = await mount({
      disabled: true,
      defaultValue: ["apple"],
      defaultOpen: true,
      class: "mine",
    });
    expect(container.firstElementChild).toHaveClass("mine");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Apple" })).not.toBeInTheDocument();
    await user.click(input());
    expect(input()).toBeDisabled();
  });

  it("focuses the input when the field's empty area is pressed", async () => {
    const user = userEvent.setup();
    const { container } = await mount({ defaultValue: ["apple"], required: true });
    expect(input()).not.toBeRequired();
    await user.click(container.querySelector(".mild-multi-select") as HTMLElement);
    expect(input()).toHaveFocus();
  });
});

itHasNoSeriousAxeViolations("MultiSelect", () =>
  select({ defaultValue: ["apple"], defaultOpen: true }),
);
