import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MultiSelect } from "./index";
import { multiSelectCases } from "@mild-ui/test-cases/multi-select";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(multiSelectCases, rendererFor(multiSelectCases));

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
];

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("MultiSelect", () => {
  it("clicks toggle options and keep the list open; typing filters and is cleared by a pick", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container } = render(MultiSelect, {
      props: { options: FRUITS, name: "f", "onUpdate:modelValue": onUpdate },
      attrs: { "aria-label": "Fruits" },
    });
    await settle();
    await user.type(input(), "ban");
    await settle();
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.click(screen.getByRole("option", { name: "Banana" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(["banana"]);
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("option", { name: "Apple" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(["banana", "apple"]);
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    expect(
      [...container.querySelectorAll<HTMLInputElement>('input[name="f"]')].map((i) => i.value),
    ).toEqual(["banana", "apple"]);
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onUpdate).toHaveBeenLastCalledWith(["apple"]);
  });

  it("a tag's Remove button removes its value and puts focus back in the input", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(MultiSelect, {
      props: {
        options: FRUITS,
        defaultValue: ["apple", "gone"],
        tagsLabel: "Picked",
        ui: { tags: "ts", tag: "tg" },
        "onUpdate:modelValue": onUpdate,
      },
      attrs: { "aria-label": "Fruits" },
    });
    await settle();
    expect(screen.getByRole("list", { name: "Picked" })).toHaveClass("ts");
    expect(screen.getByRole("button", { name: "Remove gone" })).toBeInTheDocument();
    expect(
      screen.getByText("Apple", { selector: ".mild-tag__label" }).closest(".mild-tag"),
    ).toHaveClass("tg");
    await user.click(screen.getByRole("button", { name: "Remove Apple" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(["gone"]);
    expect(input()).toHaveFocus();
  });

  it("max: the other options are disabled once it is reached; Backspace with nothing to remove", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(MultiSelect, {
      props: {
        options: FRUITS,
        defaultValue: ["apple"],
        max: 1,
        defaultOpen: true,
        emptyMessage: "None",
        "onUpdate:modelValue": onUpdate,
      },
      attrs: { "aria-label": "Fruits" },
    });
    await settle();
    expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Apple" })).not.toHaveAttribute("aria-disabled");
    input().focus();
    await user.keyboard("{Backspace}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith([]);
    await user.keyboard("{Backspace}");
    expect(onUpdate).toHaveBeenCalledTimes(1);
    await user.type(input(), "zzz");
    await settle();
    expect(screen.getByRole("status")).toHaveTextContent("None");
  });

  it("read-only: no list, no removing; class", async () => {
    const user = userEvent.setup();
    render(MultiSelect, {
      props: {
        options: FRUITS,
        defaultValue: ["apple"],
        readOnly: true,
        listLabel: "Choices",
        ui: { root: "r", trigger: "t", content: "c", listbox: "l", option: "o", empty: "e" },
      },
      attrs: { "aria-label": "Fruits", class: "mine" },
    });
    await settle();
    expect(input()).toHaveClass("mine");
    expect(screen.getByRole("button", { name: "Remove Apple" })).toBeDisabled();
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Choices");
    input().focus();
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });

  it("typing tells the parent", async () => {
    const user = userEvent.setup();
    const onInputValueChange = vi.fn();
    render(MultiSelect, { props: { options: FRUITS, onInputValueChange } });
    await settle();
    await user.type(input(), "ch");
    expect(onInputValueChange).toHaveBeenLastCalledWith("ch");
    expect(screen.getByRole("listbox")).toHaveAccessibleName("Suggestions");
  });
});
