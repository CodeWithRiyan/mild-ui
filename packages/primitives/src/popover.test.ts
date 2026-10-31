import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHoverIntent, createPopover, type PopoverInstance } from "./popover";

let trigger: HTMLButtonElement;
let content: HTMLDivElement;
let instance: PopoverInstance | null = null;

function mount(inner = '<button id="first">One</button><button id="last">Two</button>'): void {
  trigger = document.createElement("button");
  content = document.createElement("div");
  content.innerHTML = inner;
  document.body.append(trigger, content);
  trigger.focus();
}

beforeEach(() => document.body.replaceChildren());
afterEach(() => {
  instance?.destroy();
  instance = null;
  vi.useRealTimers();
});

describe("createPopover", () => {
  it("gives the content the dialog role, an id, and is focusable itself", () => {
    mount();
    instance = createPopover({ trigger, content });
    expect(content.getAttribute("role")).toBe("dialog");
    expect(content.id).not.toBe("");
    expect(content.getAttribute("tabindex")).toBe("-1");
  });

  it("keeps an explicit role", () => {
    mount();
    content.setAttribute("role", "region");
    instance = createPopover({ trigger, content });
    expect(content.getAttribute("role")).toBe("region");
  });

  it("moves focus to the first tabbable element in the content", () => {
    mount();
    instance = createPopover({ trigger, content });
    expect(document.activeElement).toBe(content.querySelector("#first"));
  });

  it("focuses the content itself when nothing inside is tabbable", () => {
    mount("<p>Just text</p>");
    instance = createPopover({ trigger, content });
    expect(document.activeElement).toBe(content);
  });

  it("leaves focus alone with autoFocus: false", () => {
    mount();
    instance = createPopover({ trigger, content, autoFocus: false });
    expect(document.activeElement).toBe(trigger);
  });

  it("returns focus to the trigger on destroy when focus was inside", () => {
    mount();
    instance = createPopover({ trigger, content });
    instance.destroy();
    expect(document.activeElement).toBe(trigger);
  });

  it("does not steal focus on destroy when it moved to another control", () => {
    mount();
    const other = document.createElement("input");
    document.body.append(other);
    instance = createPopover({ trigger, content });
    other.focus();
    instance.destroy();
    expect(document.activeElement).toBe(other);
  });

  it("asks to close when Tab leaves the last element, and Shift+Tab leaves the first", () => {
    mount();
    const onOpenChange = vi.fn();
    instance = createPopover({ trigger, content, onOpenChange });
    const last = content.querySelector<HTMLElement>("#last");
    const first = content.querySelector<HTMLElement>("#first");
    last?.focus();
    const forward = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    last?.dispatchEvent(forward);
    expect(forward.defaultPrevented).toBe(true);
    first?.focus();
    first?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("lets Tab move between elements inside the content", () => {
    mount();
    const onOpenChange = vi.fn();
    instance = createPopover({ trigger, content, onOpenChange });
    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
    content.querySelector("#first")?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("ignores other keys and stops listening after destroy", () => {
    mount();
    const onOpenChange = vi.fn();
    instance = createPopover({ trigger, content, onOpenChange });
    content.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    instance.destroy();
    content.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("createHoverIntent", () => {
  function setup() {
    vi.useFakeTimers();
    mount();
    const onOpenChange = vi.fn();
    const intent = createHoverIntent({ trigger, openDelay: 200, closeDelay: 100, onOpenChange });
    intent.setContent(content);
    return { intent, onOpenChange };
  }

  it("opens after the delay on hover and closes after leaving", () => {
    const { intent, onOpenChange } = setup();
    trigger.dispatchEvent(new MouseEvent("mouseenter"));
    vi.advanceTimersByTime(199);
    expect(onOpenChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(intent.isOpen()).toBe(true);
    trigger.dispatchEvent(new MouseEvent("mouseleave"));
    vi.advanceTimersByTime(100);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    intent.destroy();
  });

  it("stays open while the pointer is on the content", () => {
    const { intent, onOpenChange } = setup();
    trigger.dispatchEvent(new MouseEvent("mouseenter"));
    vi.advanceTimersByTime(200);
    trigger.dispatchEvent(new MouseEvent("mouseleave"));
    content.dispatchEvent(new MouseEvent("mouseenter"));
    vi.advanceTimersByTime(500);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    content.dispatchEvent(new MouseEvent("mouseleave"));
    vi.advanceTimersByTime(100);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    intent.destroy();
  });

  it("opens at once on keyboard focus and closes on blur unless focus moves into the content", () => {
    const { intent, onOpenChange } = setup();
    trigger.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    trigger.dispatchEvent(
      new FocusEvent("focusout", { bubbles: true, relatedTarget: content.querySelector("button") }),
    );
    vi.advanceTimersByTime(500);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    trigger.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    vi.advanceTimersByTime(100);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    intent.destroy();
  });

  it("setOpen syncs silently, cancels pending timers, and a detached content stops reporting", () => {
    const { intent, onOpenChange } = setup();
    trigger.dispatchEvent(new MouseEvent("mouseenter"));
    intent.setOpen(true);
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(intent.isOpen()).toBe(true);
    intent.setContent(null);
    content.dispatchEvent(new MouseEvent("mouseleave"));
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
    intent.destroy();
    trigger.dispatchEvent(new MouseEvent("mouseenter"));
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("does not report an unchanged state", () => {
    const { intent, onOpenChange } = setup();
    trigger.dispatchEvent(new MouseEvent("mouseleave"));
    vi.advanceTimersByTime(500);
    expect(onOpenChange).not.toHaveBeenCalled();
    intent.destroy();
  });
});
