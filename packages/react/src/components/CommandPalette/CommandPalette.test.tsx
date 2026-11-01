import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { CommandItem } from "../../types";
import { CommandPalette, type CommandPaletteProps } from "./CommandPalette";

const onNew = vi.fn();
const COMMANDS: CommandItem[] = [
  { id: "new", label: "New file", group: "File", keywords: ["create"], onSelect: onNew },
  { id: "open", label: "Open file", group: "File" },
  { id: "locked", label: "Lock screen", group: "System", disabled: true },
  { id: "theme", label: "Toggle theme", group: "View", shortcut: "⌘T" },
  { id: "reload", label: "Reload window" },
];

function renderPalette(props: Partial<CommandPaletteProps> = {}) {
  return render(
    <>
      <button type="button">Page</button>
      <CommandPalette commands={COMMANDS} {...props} />
    </>,
  );
}

const search = () => screen.getByRole("combobox", { name: "Command palette" });
const optionNames = () => screen.getAllByRole("option").map((option) => option.textContent);

describe("CommandPalette", () => {
  it("opens with Ctrl+K and focuses the search", async () => {
    const user = userEvent.setup();
    renderPalette();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
    expect(search()).toHaveFocus();
  });

  it("opens with Cmd+K and toggles closed with the same shortcut", async () => {
    const user = userEvent.setup();
    renderPalette();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("ignores the shortcut when it is turned off, and supports another one", async () => {
    const user = userEvent.setup();
    const { unmount } = renderPalette({ shortcut: false });
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    unmount();
    renderPalette({ shortcut: "mod+j" });
    await user.keyboard("{Control>}j{/Control}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("lists grouped commands, highlights the first and announces the count", () => {
    renderPalette({ defaultOpen: true });
    expect(screen.getByRole("group", { name: "File" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "View" })).toBeInTheDocument();
    expect(optionNames()).toEqual([
      "New file",
      "Open file",
      "Lock screen",
      "Toggle theme⌘T",
      "Reload window",
    ]);
    expect(search()).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0].id);
    expect(screen.getByRole("status")).toHaveTextContent("5 results available");
  });

  it("filters while typing, by label and keyword, best match first", async () => {
    const user = userEvent.setup();
    renderPalette({ defaultOpen: true });
    await user.type(search(), "create");
    expect(optionNames()).toEqual(["New file"]);
    await user.clear(search());
    await user.type(search(), "re");
    // Groups appear in order of their best match; ungrouped commands come last.
    expect(optionNames()).toEqual(["Lock screen", "New file", "Reload window"]);
    expect(screen.getByRole("status")).toHaveTextContent(/results? available/);
    await user.clear(search());
    await user.type(search(), "zzzz");
    expect(screen.getAllByText("No results").length).toBeGreaterThan(0);
  });

  it("moves with the arrows (wrapping), runs the command with Enter and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    renderPalette({ defaultOpen: true, onSelect, onOpenChange });
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { name: "Reload window" })).toHaveAttribute(
      "data-active",
      "true",
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onNew).toHaveBeenCalledWith(expect.objectContaining({ id: "new" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "new" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("runs a command on click and ignores disabled commands", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderPalette({ defaultOpen: true, onSelect });
    await user.click(screen.getByRole("option", { name: "Lock screen" }));
    expect(onSelect).not.toHaveBeenCalled();
    await user.click(screen.getByRole("option", { name: "Open file" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "open" }));
  });

  it("closes on Escape and returns focus to where it was", async () => {
    const user = userEvent.setup();
    renderPalette();
    screen.getByRole("button", { name: "Page" }).focus();
    await user.keyboard("{Control>}k{/Control}");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page" })).toHaveFocus();
  });

  it("is controlled through open and onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderPalette({ open: false, onOpenChange });
    await user.keyboard("{Control>}k{/Control}");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports server-side search: controlled query, no local filter, loading and error", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const { rerender } = render(
      <CommandPalette
        open
        commands={[]}
        filter={null}
        query=""
        onQueryChange={onQueryChange}
        loading
      />,
    );
    expect(screen.getAllByText("Loading…").length).toBeGreaterThan(0);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    await user.type(search(), "a");
    expect(onQueryChange).toHaveBeenCalledWith("a");
    rerender(
      <CommandPalette open commands={COMMANDS} filter={null} query="zzz" onQueryChange={vi.fn()} />,
    );
    expect(screen.getAllByRole("option")).toHaveLength(COMMANDS.length);
    rerender(<CommandPalette open commands={[]} error />);
    expect(screen.getAllByText("Could not load the commands").length).toBeGreaterThan(0);
  });

  it("takes a custom filter, labels and messages", () => {
    renderPalette({
      defaultOpen: true,
      label: "Perintah",
      placeholder: "Cari…",
      filter: (commands) => commands.filter((command) => command.id === "theme"),
      formatResultCount: (count) => `${count} hasil`,
    });
    expect(screen.getByRole("combobox", { name: "Perintah" })).toHaveAttribute(
      "placeholder",
      "Cari…",
    );
    expect(optionNames()).toEqual(["Toggle theme⌘T"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 hasil");
  });

  it("applies className to the overlay", () => {
    renderPalette({ defaultOpen: true, className: "mine" });
    expect(document.querySelector("[data-dialog-overlay]")).toHaveClass(
      "mild-command-palette-overlay",
      "mine",
    );
  });
});

itHasNoSeriousAxeViolations("CommandPalette", () => (
  <CommandPalette commands={COMMANDS} defaultOpen />
));
