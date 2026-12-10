import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MultiSelect } from "./MultiSelect";

const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
];

const input = () => screen.getByRole("combobox") as HTMLInputElement;

describe("MultiSelect", () => {
  it("clicks toggle options and keep the list open; typing filters and is cleared by a pick", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <MultiSelect aria-label="Fruits" options={FRUITS} onValueChange={onValueChange} name="f" />,
    );
    await user.type(input(), "ban");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["banana"]);
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["banana", "apple"]);
    expect(screen.getByRole("option", { name: "Apple" })).toHaveAttribute("aria-selected", "true");
    expect(
      [...container.querySelectorAll<HTMLInputElement>('input[name="f"]')].map((i) => i.value),
    ).toEqual(["banana", "apple"]);
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["apple"]);
  });

  it("a tag's Remove button removes its value and puts focus back in the input", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Fruits"
        options={FRUITS}
        defaultValue={["apple", "gone"]}
        onValueChange={onValueChange}
        tagsLabel="Picked"
        ui={{ tags: "ts", tag: "tg" }}
      />,
    );
    expect(screen.getByRole("list", { name: "Picked" })).toHaveClass("ts");
    // A value that is not an option shows as it is.
    expect(screen.getByRole("button", { name: "Remove gone" })).toBeInTheDocument();
    expect(
      screen.getByText("Apple", { selector: ".mild-tag__label" }).closest(".mild-tag"),
    ).toHaveClass("tg");
    await user.click(screen.getByRole("button", { name: "Remove Apple" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["gone"]);
    expect(input()).toHaveFocus();
  });

  it("max: the other options are disabled once it is reached; Backspace with nothing to remove", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MultiSelect
        aria-label="Fruits"
        options={FRUITS}
        defaultValue={["apple"]}
        max={1}
        defaultOpen
        onValueChange={onValueChange}
        emptyMessage="None"
      />,
    );
    await act(async () => {});
    expect(screen.getByRole("option", { name: "Banana" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "Apple" })).not.toHaveAttribute("aria-disabled");
    act(() => input().focus());
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    await user.type(input(), "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("None");
  });

  it("read-only: no list, no removing; ref and className", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLInputElement>();
    render(
      <MultiSelect
        ref={ref}
        aria-label="Fruits"
        options={FRUITS}
        defaultValue={["apple"]}
        readOnly
        className="mine"
        listLabel="Choices"
        ui={{ root: "r", trigger: "t", content: "c", listbox: "l", option: "o", empty: "e" }}
      />,
    );
    expect(ref.current).toBe(input());
    expect(input()).toHaveClass("mine");
    expect(screen.getByRole("button", { name: "Remove Apple" })).toBeDisabled();
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAccessibleName("Choices");
    act(() => input().focus());
    await user.keyboard("{ArrowDown}");
    expect(input()).toHaveAttribute("aria-expanded", "false");
  });
});
