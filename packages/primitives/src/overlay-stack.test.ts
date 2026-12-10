import { afterEach, describe, expect, it, vi } from "vitest";
import {
  OVERLAY_BRANCH_ATTRIBUTE,
  createOverlay,
  getOverlays,
  getScrollLockCount,
  getTopOverlay,
  type OverlayInstance,
  type OverlayOptions,
} from "./overlay-stack";

const opened: OverlayInstance[] = [];

/** A trigger button and an overlay element with one button inside, both in the document. */
function mount(name: string) {
  const trigger = document.createElement("button");
  trigger.textContent = `Open ${name}`;
  const element = document.createElement("div");
  const inner = document.createElement("button");
  inner.textContent = `${name} action`;
  element.append(inner);
  document.body.append(trigger, element);
  return { trigger, element, inner };
}

/** Opens an overlay the way a component does: its trigger has focus, then focus moves in. */
function open(name: string, options: Partial<OverlayOptions> = {}) {
  const parts = mount(name);
  parts.trigger.focus();
  const overlay = createOverlay({ element: parts.element, ...options });
  opened.push(overlay);
  parts.inner.focus();
  return { ...parts, overlay };
}

function press(key: string, target: Element = document.activeElement ?? document.body) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

function click(target: Element, from: Element = target) {
  // jsdom has no PointerEvent; the stack only reads the type and the target.
  from.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

afterEach(() => {
  for (const overlay of opened.splice(0)) overlay.destroy();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

describe("order", () => {
  it("keeps open overlays in the order they opened; the last is the top", () => {
    const a = open("a").overlay;
    const b = open("b").overlay;
    const c = open("c").overlay;
    expect(getOverlays()).toEqual([a, b, c]);
    expect(getTopOverlay()).toBe(c);
    expect([a.isTop(), b.isTop(), c.isTop()]).toEqual([false, false, true]);

    b.destroy();
    expect(getOverlays()).toEqual([a, c]);
    expect(b.isOpen()).toBe(false);
    c.destroy();
    expect(getTopOverlay()).toBe(a);
    a.destroy();
    expect(getTopOverlay()).toBeNull();
  });

  it("finds the topmost modal overlay under non-modal ones", () => {
    const dialog = open("dialog", { modal: true }).overlay;
    const tooltip = open("tooltip").overlay;
    expect(tooltip.isTop()).toBe(true);
    expect(dialog.isTopModal()).toBe(true);
    expect(tooltip.isTopModal()).toBe(false);
  });

  it("tells whether a node is inside an overlay opened above", () => {
    const dialog = open("dialog", { modal: true });
    const popover = open("popover");
    expect(dialog.overlay.containsAbove(popover.inner)).toBe(true);
    expect(dialog.overlay.containsAbove(dialog.inner)).toBe(false);
    expect(popover.overlay.containsAbove(dialog.inner)).toBe(false);
    popover.overlay.destroy();
    expect(popover.overlay.containsAbove(popover.inner)).toBe(false);
  });

  it("drops an overlay whose element left the document", () => {
    const a = open("a").overlay;
    const b = open("b");
    b.element.remove();
    expect(getOverlays()).toEqual([a]);
    expect(b.overlay.isOpen()).toBe(false);
  });

  it("is shared through globalThis, so another copy of the module sees the same stack", async () => {
    const a = open("a").overlay;
    vi.resetModules();
    // A query string makes Vite load a second, separate instance of the module.
    // @ts-expect-error -- TypeScript does not resolve the query string.
    const copy: typeof import("./overlay-stack") = await import("./overlay-stack?copy");
    expect(copy.getOverlays()).toEqual([a]);
    const b = copy.createOverlay({ element: mount("b").element });
    opened.push(b);
    expect(getTopOverlay()).toBe(b);
  });
});

describe("Escape", () => {
  it("goes to the top overlay only, so nested overlays close from the top down", () => {
    const calls: string[] = [];
    const close = (name: string) => () => {
      calls.push(name);
      const entry = opened.find((overlay) => overlay.element.textContent?.startsWith(name));
      entry?.destroy();
    };
    open("outer", { modal: true, onEscape: close("outer") });
    open("inner", { modal: true, onEscape: close("inner") });
    open("tip", { onEscape: close("tip") });

    press("Escape");
    expect(calls).toEqual(["tip"]);
    press("Escape");
    expect(calls).toEqual(["tip", "inner"]);
    press("Escape");
    expect(calls).toEqual(["tip", "inner", "outer"]);
    expect(getOverlays()).toEqual([]);
  });

  it("swallows the key it handles", () => {
    const onEscape = vi.fn();
    open("a", { onEscape });
    const event = press("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(onEscape).toHaveBeenCalledWith(event);
  });

  it("is not passed down when the top overlay ignores Escape", () => {
    const below = vi.fn();
    open("below", { onEscape: below });
    open("top");
    expect(press("Escape").defaultPrevented).toBe(false);
    expect(below).not.toHaveBeenCalled();
  });

  it("leaves an Escape that something inside already handled", () => {
    const onEscape = vi.fn();
    const { inner } = open("a", { onEscape });
    inner.addEventListener("keydown", (event) => event.preventDefault());
    press("Escape", inner);
    expect(onEscape).not.toHaveBeenCalled();
  });

  it("ignores other keys and IME composition", () => {
    const onEscape = vi.fn();
    open("a", { onEscape });
    press("Enter");
    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, isComposing: true }),
    );
    expect(onEscape).not.toHaveBeenCalled();
  });

  it("stops listening when the last overlay closes", () => {
    const onEscape = vi.fn();
    const { overlay } = open("a", { onEscape });
    overlay.destroy();
    press("Escape");
    expect(onEscape).not.toHaveBeenCalled();
  });

  it("can change handlers while open", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { overlay } = open("a", { onEscape: first });
    overlay.setHandlers({ onEscape: second });
    press("Escape");
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe("outside clicks", () => {
  it("go to the top overlay only", () => {
    const below = vi.fn();
    const above = vi.fn();
    open("below", { onOutsideClick: below });
    const top = open("above", { onOutsideClick: above });

    click(top.inner);
    expect(above).not.toHaveBeenCalled();

    click(document.body);
    expect(above).toHaveBeenCalledTimes(1);
    expect(below).not.toHaveBeenCalled();
  });

  it("count the `inside` elements as inside", () => {
    const onOutsideClick = vi.fn();
    const { trigger } = open("tip", { onOutsideClick, inside: () => [null, trigger] });
    click(trigger);
    expect(onOutsideClick).not.toHaveBeenCalled();
  });

  it("ignore a press that started inside (a text selection) and branch elements", () => {
    const onOutsideClick = vi.fn();
    const { inner } = open("a", { onOutsideClick });
    click(document.body, inner);
    expect(onOutsideClick).not.toHaveBeenCalled();

    const region = document.createElement("section");
    region.setAttribute(OVERLAY_BRANCH_ATTRIBUTE, "");
    const toast = document.createElement("button");
    region.append(toast);
    document.body.append(region);
    click(toast);
    click(document.body, toast);
    expect(onOutsideClick).not.toHaveBeenCalled();

    click(document.body);
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("without a handler on the top overlay, nothing happens", () => {
    const below = vi.fn();
    open("below", { onOutsideClick: below });
    open("top");
    click(document.body);
    expect(below).not.toHaveBeenCalled();
  });

  it("a click that opens an overlay is not an outside click of it", () => {
    const onOutsideClick = vi.fn();
    const { trigger, element } = mount("a");
    trigger.addEventListener("click", () => {
      opened.push(createOverlay({ element, onOutsideClick }));
    });
    click(trigger);
    expect(getTopOverlay()?.element).toBe(element);
    expect(onOutsideClick).not.toHaveBeenCalled();
  });
});

describe("scroll lock", () => {
  it("is counted across overlays and released when the last one closes", () => {
    document.body.style.overflow = "scroll";
    const first = open("first", { modal: true }).overlay;
    const tooltip = open("tip").overlay;
    const second = open("second", { lockScroll: true }).overlay;
    expect(getScrollLockCount()).toBe(2);
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.body.classList.contains("mild-modal-open")).toBe(true);

    first.destroy();
    expect(document.body.style.overflow).toBe("hidden");
    tooltip.destroy();
    second.destroy();
    second.destroy();
    expect(getScrollLockCount()).toBe(0);
    expect(document.body.style.overflow).toBe("scroll");
    expect(document.body.classList.contains("mild-modal-open")).toBe(false);
  });

  it("is released when a locking overlay is dropped", () => {
    const { element } = open("a", { modal: true });
    element.remove();
    getOverlays();
    expect(getScrollLockCount()).toBe(0);
    expect(document.body.style.overflow).toBe("");
  });

  it("can be turned off for a modal overlay", () => {
    open("a", { modal: true, lockScroll: false });
    expect(getScrollLockCount()).toBe(0);
  });
});

describe("focus return", () => {
  it("returns focus to the trigger, each nested overlay to its own", () => {
    const outer = open("outer", { modal: true });
    const inner = open("inner", { modal: true });
    inner.overlay.destroy();
    expect(document.activeElement).toBe(inner.trigger);
    outer.inner.focus();
    outer.overlay.destroy();
    expect(document.activeElement).toBe(outer.trigger);
  });

  it("returns focus when it was lost with the overlay (focus on the body)", () => {
    const { overlay, trigger, inner } = open("a");
    inner.blur();
    overlay.destroy();
    expect(document.activeElement).toBe(trigger);
  });

  it("does not steal focus the user moved elsewhere", () => {
    const { overlay } = open("a");
    const elsewhere = document.createElement("input");
    document.body.append(elsewhere);
    elsewhere.focus();
    overlay.destroy();
    expect(document.activeElement).toBe(elsewhere);
  });

  it("goes to a given element, or nowhere", () => {
    const target = document.createElement("button");
    document.body.append(target);
    open("a", { returnFocus: target }).overlay.destroy();
    expect(document.activeElement).toBe(target);

    const b = open("b", { returnFocus: false });
    b.overlay.destroy();
    expect(document.activeElement).toBe(b.inner);
  });

  it("skips a trigger that left the document", () => {
    const { overlay, trigger } = open("a");
    trigger.remove();
    expect(() => overlay.destroy()).not.toThrow();
    expect(document.activeElement).not.toBe(trigger);
  });
});
