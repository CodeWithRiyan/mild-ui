import { h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommandPalette } from "./index";
import { commandPaletteCases } from "@mild-ui/test-cases/command-palette";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(commandPaletteCases, rendererFor(commandPaletteCases));

const run = vi.fn();
const ITEMS = [
  { value: "home", label: "Go home", group: "Navigation" },
  { value: "theme", label: "Toggle theme", onSelect: run },
  { value: "help", label: "Help", shortcut: "?" },
];
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("CommandPalette", () => {
  it("Ctrl+K toggles it; a click runs a command (its onSelect, then select) and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpen = vi.fn();
    render({
      setup: () => () => [
        h("button", { type: "button" }, "Before"),
        h(CommandPalette, { items: ITEMS, onSelect, "onUpdate:open": onOpen }),
      ],
    });
    await settle();
    const before = screen.getByRole("button", { name: "Before" });
    before.focus();
    await user.keyboard("{Control>}k{/Control}");
    await settle();
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.click(screen.getByRole("option", { name: "Toggle theme" }));
    await settle();
    expect(run).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenLastCalledWith("theme");
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(before).toHaveFocus();
    await user.keyboard("{Control>}k{/Control}");
    await settle();
    expect(screen.getByRole("combobox")).toHaveValue("");
    await user.keyboard("{Control>}k{/Control}");
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("an empty search result says so; a click on the overlay closes", async () => {
    const user = userEvent.setup();
    render(CommandPalette, {
      props: { items: ITEMS, defaultOpen: true, emptyMessage: "Nothing found", ui: { empty: "e" } },
    });
    await settle();
    await user.type(screen.getByRole("combobox"), "zzz");
    await settle();
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found");
    expect(screen.getByRole("status")).toHaveClass("e");
    await fireEvent.pointerDown(document.querySelector(".mild-command-palette-overlay")!);
    await fireEvent.click(document.querySelector(".mild-command-palette-overlay")!);
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("hotkey false: no shortcut; another key; a custom filter; class names", async () => {
    const user = userEvent.setup();
    const hotkey = ref<string | false>(false);
    render({
      setup: () => () =>
        h(CommandPalette, {
          items: ITEMS,
          hotkey: hotkey.value,
          filter: (item: { value: string }, query: string) => item.value.startsWith(query),
          class: "mine",
          ui: { overlay: "ov", search: "s", input: "i", listbox: "l", option: "o", group: "g" },
        }),
    });
    await settle();
    await user.keyboard("{Control>}k{/Control}");
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    hotkey.value = "p";
    await settle();
    await user.keyboard("{Meta>}p{/Meta}");
    await settle();
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("mild-command-palette", "mine");
    expect(document.querySelector(".mild-command-palette-overlay")).toHaveClass("ov");
    expect(document.querySelector(".mild-command-palette__search")).toHaveClass("s");
    expect(screen.getByRole("combobox")).toHaveClass("i");
    expect(screen.getByRole("listbox")).toHaveClass("l");
    expect(screen.getByRole("group")).toHaveClass("g");
    expect(screen.getAllByRole("option")[0]).toHaveClass("o");
    await user.type(screen.getByRole("combobox"), "he");
    await settle();
    expect(screen.getAllByRole("option").map((option) => option.textContent?.trim())).toEqual([
      "Help?",
    ]);
  });

  it("controlled: open comes from the parent", async () => {
    const { rerender } = render(CommandPalette, { props: { items: ITEMS, open: false } });
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    await rerender({ open: true });
    await settle();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
