import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommandPalette } from "./CommandPalette";

const run = vi.fn();
const ITEMS = [
  { value: "home", label: "Go home", group: "Navigation" },
  { value: "theme", label: "Toggle theme", onSelect: run },
  { value: "help", label: "Help", shortcut: "?" },
];

describe("CommandPalette", () => {
  it("Ctrl+K toggles it; a click runs a command (its onSelect, then the palette's) and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <>
        <button type="button">Before</button>
        <CommandPalette items={ITEMS} onSelect={onSelect} onOpenChange={onOpenChange} />
      </>,
    );
    const before = screen.getByRole("button", { name: "Before" });
    act(() => before.focus());
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.click(screen.getByRole("option", { name: "Toggle theme" }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenLastCalledWith("theme");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(before).toHaveFocus();
    // Open again: the search starts empty; Ctrl+K closes it.
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("combobox")).toHaveValue("");
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("an empty search result says so; a click on the overlay closes", async () => {
    const user = userEvent.setup();
    render(
      <CommandPalette items={ITEMS} defaultOpen emptyMessage="Nothing found" ui={{ empty: "e" }} />,
    );
    await act(async () => {});
    await user.type(screen.getByRole("combobox"), "zzz");
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found");
    expect(screen.getByRole("status")).toHaveClass("e");
    fireEvent.pointerDown(document.querySelector(".mild-command-palette-overlay")!);
    fireEvent.click(document.querySelector(".mild-command-palette-overlay")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("hotkey false: no shortcut; another key; a custom filter; class names", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CommandPalette items={ITEMS} hotkey={false} />);
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(
      <CommandPalette
        items={ITEMS}
        hotkey="p"
        filter={(item, query) => item.value.startsWith(query)}
        className="mine"
        ui={{ overlay: "ov", search: "s", input: "i", listbox: "l", option: "o", group: "g" }}
      />,
    );
    await user.keyboard("{Meta>}p{/Meta}");
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("mild-command-palette", "mine");
    expect(document.querySelector(".mild-command-palette-overlay")).toHaveClass("ov");
    expect(document.querySelector(".mild-command-palette__search")).toHaveClass("s");
    expect(screen.getByRole("combobox")).toHaveClass("i");
    expect(screen.getByRole("listbox")).toHaveClass("l");
    expect(screen.getByRole("group")).toHaveClass("g");
    expect(screen.getAllByRole("option")[0]).toHaveClass("o");
    await user.type(screen.getByRole("combobox"), "he");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Help?"]);
  });

  it("controlled: open comes from the parent", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <CommandPalette items={ITEMS} open={false} onOpenChange={onOpenChange} />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<CommandPalette items={ITEMS} open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
