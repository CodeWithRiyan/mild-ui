import { afterEach, describe, expect, it, vi } from "vitest";
import { createHotkey, matchesHotkey } from "./hotkey";

const key = (init: KeyboardEventInit, target: EventTarget = document) => {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createHotkey", () => {
  it("Ctrl+K and ⌘K trigger it and cancel the browser's use; K alone does not", () => {
    const onTrigger = vi.fn();
    const hotkey = createHotkey({ key: "k", onTrigger });
    expect(key({ key: "k", ctrlKey: true }).defaultPrevented).toBe(true);
    expect(key({ key: "K", metaKey: true }).defaultPrevented).toBe(true);
    expect(key({ key: "k" }).defaultPrevented).toBe(false);
    expect(key({ key: "k", ctrlKey: true, altKey: true }).defaultPrevented).toBe(false);
    expect(onTrigger).toHaveBeenCalledTimes(2);
    hotkey.setEnabled(false);
    key({ key: "k", ctrlKey: true });
    hotkey.setEnabled(true);
    // Something else handled it already.
    const handled = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, cancelable: true });
    handled.preventDefault();
    document.dispatchEvent(handled);
    expect(onTrigger).toHaveBeenCalledTimes(2);
    hotkey.destroy();
    key({ key: "k", ctrlKey: true });
    expect(onTrigger).toHaveBeenCalledTimes(2);
  });

  it("a single key is ignored while typing in a field", () => {
    document.body.innerHTML = `<input /><div></div>`;
    const onTrigger = vi.fn();
    const area = document.querySelector("div")!;
    const hotkey = createHotkey({ key: "/", mod: false, target: area, onTrigger });
    key({ key: "/" }, area);
    key({ key: "/", ctrlKey: true }, area);
    expect(onTrigger).toHaveBeenCalledTimes(1);
    expect(matchesHotkey(new KeyboardEvent("keydown", { key: "/" }), "/", false)).toBe(true);
    const input = document.querySelector("input")!;
    const typing = new KeyboardEvent("keydown", { key: "/", bubbles: true });
    input.dispatchEvent(typing);
    expect(matchesHotkey(typing, "/", false)).toBe(false);
    hotkey.destroy();
  });
});
