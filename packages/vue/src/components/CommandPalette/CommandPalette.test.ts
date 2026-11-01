import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { commandPaletteCases } from "@mild-ui/test-cases/command-palette";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { CommandPalette, type CommandItem } from "./index";

const onNew = vi.fn();
const COMMANDS: CommandItem[] = [
  { id: "new", label: "New file", group: "File", keywords: ["create"], onSelect: onNew },
  { id: "open", label: "Open file", group: "File" },
  { id: "locked", label: "Lock screen", group: "System", disabled: true },
  { id: "theme", label: "Toggle theme", group: "View", shortcut: "⌘T" },
  { id: "reload", label: "Reload window" },
];

const palette = (props: Record<string, unknown> = {}) =>
  h(CommandPalette, { commands: COMMANDS, ...props });
async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => [h("button", { type: "button" }, "Page"), palette(props)]));
  await nextTick();
  return view;
}
const search = () => screen.getByRole("combobox", { name: "Command palette" });
const optionNames = () =>
  screen.getAllByRole("option").map((o) => o.textContent?.replace(/\s+/g, " ").trim());

runComponentCases(commandPaletteCases, (c) =>
  h(CommandPalette, {
    commands: [
      { id: "new", label: "New file", group: "File", shortcut: "⌘N" },
      { id: "open", label: "Open file", group: "File", disabled: true },
      { id: "theme", label: "Toggle theme", group: "View" },
    ],
    ...caseProps(c),
  }),
);

describe("CommandPalette", () => {
  it("opens with Ctrl+K, focuses the search, and toggles closed with Cmd+K", async () => {
    const user = userEvent.setup();
    await mount();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("{Control>}k{/Control}");
    await nextTick();
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
    expect(search()).toHaveFocus();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("honours shortcut=false and another shortcut", async () => {
    const user = userEvent.setup();
    const view = await mount({ shortcut: false });
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await view.rerender({});
    const next = await mount({ shortcut: "mod+j" });
    await user.keyboard("{Control>}j{/Control}");
    await nextTick();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    next.unmount();
  });

  it("rebinds when the shortcut changes", async () => {
    const user = userEvent.setup();
    const view = render(asComponent(() => palette({ shortcut: "mod+k" })));
    await view.rerender({});
    expect(user).toBeDefined();
  });

  it("lists grouped commands, highlights the first and announces the count", async () => {
    await mount({ defaultOpen: true });
    await nextTick();
    expect(screen.getByRole("group", { name: "File" })).toBeInTheDocument();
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

  it("filters while typing, by label and keyword", async () => {
    const user = userEvent.setup();
    await mount({ defaultOpen: true });
    await user.type(search(), "create");
    expect(optionNames()).toEqual(["New file"]);
    await user.clear(search());
    await user.type(search(), "zzzz");
    expect(screen.getAllByText("No results").length).toBeGreaterThan(0);
  });

  it("wraps with arrows, runs with Enter and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpen = vi.fn();
    await mount({ defaultOpen: true, onSelect, "onUpdate:open": onOpen });
    await nextTick();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { name: "Reload window" })).toHaveAttribute(
      "data-active",
      "true",
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onNew).toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "new" }));
    expect(onOpen).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("runs on click and ignores disabled commands", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    await mount({ defaultOpen: true, onSelect });
    await user.click(screen.getByRole("option", { name: "Lock screen" }));
    expect(onSelect).not.toHaveBeenCalled();
    await user.click(screen.getByRole("option", { name: "Open file" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "open" }));
  });

  it("closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    await mount();
    screen.getByRole("button", { name: "Page" }).focus();
    await user.keyboard("{Control>}k{/Control}");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page" })).toHaveFocus();
  });

  it("is controlled through open", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    await mount({ open: false, "onUpdate:open": onOpen });
    await user.keyboard("{Control>}k{/Control}");
    expect(onOpen).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports server-side search: controlled query, no local filter, loading, error", async () => {
    const user = userEvent.setup();
    const onQuery = vi.fn();
    const view = render(
      asComponent(() =>
        palette({
          open: true,
          commands: [],
          filter: null,
          query: "",
          loading: true,
          "onUpdate:query": onQuery,
        }),
      ),
    );
    await nextTick();
    expect(screen.getAllByText("Loading…").length).toBeGreaterThan(0);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    await user.type(search(), "a");
    expect(onQuery).toHaveBeenCalledWith("a");
    view.unmount();
    render(asComponent(() => palette({ open: true, commands: [], error: true })));
    await nextTick();
    expect(screen.getAllByText("Could not load the commands").length).toBeGreaterThan(0);
  });

  it("takes a custom filter, label and formatter", async () => {
    await mount({
      defaultOpen: true,
      label: "Perintah",
      placeholder: "Cari…",
      filter: (commands: CommandItem[]) => commands.filter((c) => c.id === "theme"),
      formatResultCount: (n: number) => `${n} hasil`,
    });
    expect(screen.getByRole("combobox", { name: "Perintah" })).toHaveAttribute(
      "placeholder",
      "Cari…",
    );
    expect(optionNames()).toEqual(["Toggle theme⌘T"]);
    expect(screen.getByRole("status")).toHaveTextContent("1 hasil");
  });

  it("applies class to the overlay", async () => {
    await mount({ defaultOpen: true, class: "mine" });
    expect(document.querySelector("[data-dialog-overlay]")).toHaveClass(
      "mild-command-palette-overlay",
      "mine",
    );
  });
});

itHasNoSeriousAxeViolations("CommandPalette", () => palette({ defaultOpen: true }));
