import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createHotkey,
  filterCommands,
  groupCommands,
  type CommandItem,
  type HotkeyInstance,
} from "./command-palette";

const commands: CommandItem[] = [
  { id: "new", label: "New file", group: "File", keywords: ["create"] },
  { id: "open", label: "Open file", group: "File" },
  { id: "theme", label: "Toggle dark theme", group: "View", keywords: ["appearance", "mode"] },
  { id: "reload", label: "Reload window" },
  { id: "close", label: "Close window", group: "File", disabled: true },
];

describe("filterCommands", () => {
  it("keeps everything for an empty query", () => {
    expect(filterCommands(commands, "  ")).toEqual(commands);
  });

  it("matches label prefixes, then word starts, then substrings, then keywords", () => {
    const ids = (query: string): string[] => filterCommands(commands, query).map((c) => c.id);
    expect(ids("open")).toEqual(["open"]);
    expect(ids("file")).toEqual(["new", "open"]);
    expect(ids("w")).toEqual(["reload", "close", "new"]);
    expect(ids("dow")).toEqual(["reload", "close"]);
    expect(ids("appear")).toEqual(["theme"]);
  });

  it("matches in order across the label as a last resort", () => {
    expect(filterCommands(commands, "tgt").map((c) => c.id)).toEqual(["theme"]);
  });

  it("ranks better matches first and is case-insensitive", () => {
    const ranked = filterCommands(commands, "RE").map((c) => c.id);
    expect(ranked[0]).toBe("reload");
    expect(ranked).toContain("new");
  });

  it("returns nothing when nothing matches", () => {
    expect(filterCommands(commands, "zzzz")).toEqual([]);
  });
});

describe("groupCommands", () => {
  it("groups by name in order of first appearance, keeping ungrouped items together", () => {
    const groups = groupCommands(commands);
    expect(groups.map((group) => [group.group, group.items.map((i) => i.id)])).toEqual([
      ["File", ["new", "open", "close"]],
      ["View", ["theme"]],
      [undefined, ["reload"]],
    ]);
  });

  it("returns no groups for no items", () => {
    expect(groupCommands([])).toEqual([]);
  });
});

describe("createHotkey", () => {
  let hotkey: HotkeyInstance | null = null;
  afterEach(() => hotkey?.destroy());

  const press = (init: KeyboardEventInit, target: EventTarget = document): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };

  it("fires on Ctrl+K and Cmd+K and prevents the browser default", () => {
    const onTrigger = vi.fn();
    hotkey = createHotkey({ onTrigger });
    expect(press({ key: "k", ctrlKey: true }).defaultPrevented).toBe(true);
    expect(press({ key: "K", metaKey: true }).defaultPrevented).toBe(true);
    expect(onTrigger).toHaveBeenCalledTimes(2);
  });

  it("ignores the bare key, other modifiers and other keys", () => {
    const onTrigger = vi.fn();
    hotkey = createHotkey({ onTrigger });
    press({ key: "k" });
    press({ key: "k", ctrlKey: true, shiftKey: true });
    press({ key: "k", ctrlKey: true, altKey: true });
    press({ key: "j", ctrlKey: true });
    expect(onTrigger).not.toHaveBeenCalled();
  });

  it("supports other combos, with shift and alt", () => {
    const onTrigger = vi.fn();
    hotkey = createHotkey({ combo: "mod+shift+p", onTrigger });
    press({ key: "p", ctrlKey: true });
    expect(onTrigger).not.toHaveBeenCalled();
    press({ key: "p", ctrlKey: true, shiftKey: true });
    hotkey.destroy();
    hotkey = createHotkey({ combo: "alt+/", onTrigger });
    press({ key: "/", altKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(2);
  });

  it("works while typing in a field", () => {
    const onTrigger = vi.fn();
    hotkey = createHotkey({ onTrigger });
    const field = document.createElement("input");
    document.body.append(field);
    press({ key: "k", ctrlKey: true }, field);
    expect(onTrigger).toHaveBeenCalledTimes(1);
    field.remove();
  });

  it("listens on a given target and stops after destroy", () => {
    const onTrigger = vi.fn();
    const target = document.createElement("div");
    hotkey = createHotkey({ onTrigger, target });
    press({ key: "k", ctrlKey: true }, target);
    expect(onTrigger).toHaveBeenCalledTimes(1);
    hotkey.destroy();
    press({ key: "k", ctrlKey: true }, target);
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });
});
