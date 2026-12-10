import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTooltip } from "./tooltip";

function mount(): { trigger: HTMLButtonElement; tooltip: HTMLDivElement } {
  const trigger = document.createElement("button");
  trigger.textContent = "Save";
  const tooltip = document.createElement("div");
  tooltip.textContent = "Save your changes";
  document.body.append(trigger, tooltip);
  return { trigger, tooltip };
}

function mouse(element: HTMLElement, type: "mouseenter" | "mouseleave"): void {
  element.dispatchEvent(new MouseEvent(type));
}

function press(key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  document.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("createTooltip: ARIA wiring", () => {
  it("gives the tooltip a role and an id, and describes the trigger with it", () => {
    const { trigger, tooltip } = mount();
    createTooltip({ trigger, tooltip });

    expect(tooltip.getAttribute("role")).toBe("tooltip");
    expect(tooltip.id).toMatch(/^mild-tooltip-\d+$/);
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);
  });

  it("keeps an existing id and appends to an existing aria-describedby", () => {
    const { trigger, tooltip } = mount();
    tooltip.id = "tip";
    trigger.setAttribute("aria-describedby", "hint");
    createTooltip({ trigger, tooltip });

    expect(tooltip.id).toBe("tip");
    expect(trigger.getAttribute("aria-describedby")).toBe("hint tip");
  });

  it("does not add the id twice", () => {
    const { trigger, tooltip } = mount();
    tooltip.id = "tip";
    trigger.setAttribute("aria-describedby", "tip");
    createTooltip({ trigger, tooltip });

    expect(trigger.getAttribute("aria-describedby")).toBe("tip");
  });
});

describe("createTooltip: hover", () => {
  it("shows after the open delay and hides after the close delay", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    const instance = createTooltip({
      trigger,
      tooltip,
      openDelay: 300,
      closeDelay: 100,
      onOpenChange,
    });

    mouse(trigger, "mouseenter");
    expect(instance.isOpen()).toBe(false);
    vi.advanceTimersByTime(299);
    expect(onOpenChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(instance.isOpen()).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    mouse(trigger, "mouseleave");
    expect(instance.isOpen()).toBe(true);
    vi.advanceTimersByTime(100);
    expect(instance.isOpen()).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("does not show when the pointer leaves before the delay", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    createTooltip({ trigger, tooltip, onOpenChange });

    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(100);
    mouse(trigger, "mouseleave");
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("stays open while the pointer moves onto the tooltip", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip, openDelay: 0, closeDelay: 100 });

    mouse(trigger, "mouseenter");
    expect(instance.isOpen()).toBe(true);
    mouse(trigger, "mouseleave");
    mouse(tooltip, "mouseenter");
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(true);

    mouse(tooltip, "mouseleave");
    vi.advanceTimersByTime(100);
    expect(instance.isOpen()).toBe(false);
  });

  it("shows immediately with a zero delay", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip, openDelay: 0, closeDelay: 0 });

    mouse(trigger, "mouseenter");
    expect(instance.isOpen()).toBe(true);
    mouse(trigger, "mouseleave");
    expect(instance.isOpen()).toBe(false);
  });
});

describe("createTooltip: keyboard", () => {
  it("shows on focus without delay and hides on blur", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    const instance = createTooltip({ trigger, tooltip, onOpenChange });

    trigger.focus();
    expect(instance.isOpen()).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);

    trigger.blur();
    expect(instance.isOpen()).toBe(false);
  });

  it("stays open while the trigger has focus, even when the pointer leaves", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip, closeDelay: 100 });

    trigger.focus();
    mouse(trigger, "mouseenter");
    mouse(trigger, "mouseleave");
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(true);

    trigger.blur();
    expect(instance.isOpen()).toBe(false);
  });

  it("hides on Escape while open, and ignores Escape while closed", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip });

    expect(press("Escape").defaultPrevented).toBe(false);
    trigger.focus();
    expect(press("Escape").defaultPrevented).toBe(true);
    expect(instance.isOpen()).toBe(false);
    expect(press("Enter").defaultPrevented).toBe(false);
  });

  it("does not report a change when focus follows a hover that already opened it", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    createTooltip({ trigger, tooltip, openDelay: 0, onOpenChange });

    mouse(trigger, "mouseenter");
    trigger.focus();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});

describe("createTooltip: imperative API", () => {
  it("setOpen syncs the state without calling onOpenChange and cancels pending timers", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    const instance = createTooltip({ trigger, tooltip, onOpenChange });

    mouse(trigger, "mouseenter");
    instance.setOpen(false);
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();

    instance.setOpen(true);
    expect(instance.isOpen()).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("destroy stops listening and cancels a pending show", () => {
    const { trigger, tooltip } = mount();
    const onOpenChange = vi.fn();
    const instance = createTooltip({ trigger, tooltip });
    const tracked = createTooltip({ trigger, tooltip, onOpenChange });
    instance.destroy();

    mouse(trigger, "mouseenter");
    tracked.destroy();
    vi.advanceTimersByTime(1000);
    trigger.focus();
    mouse(tooltip, "mouseenter");
    press("Escape");
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);
  });
});

describe("createTooltip: positioning", () => {
  // Fake rectangles: jsdom has no layout.
  function fakeRect(element: Element, x: number, y: number, width: number, height: number) {
    vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
      x,
      y,
      width,
      height,
      left: x,
      top: y,
      right: x + width,
      bottom: y + height,
      toJSON: () => ({}),
    } as DOMRect);
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("places itself above the trigger when it shows, with the default 8px gap", () => {
    const { trigger, tooltip } = mount();
    fakeRect(trigger, 400, 300, 100, 40);
    fakeRect(tooltip, 0, 0, 120, 30);
    createTooltip({ trigger, tooltip, openDelay: 0 });

    trigger.focus();
    expect(tooltip.style.left).toBe("390px");
    expect(tooltip.style.top).toBe("262px");
    expect(tooltip.getAttribute("data-side")).toBe("top");
    expect(tooltip.getAttribute("data-align")).toBe("center");
  });

  it("flips below when there is no room above, and follows scrolling", () => {
    const { trigger, tooltip } = mount();
    fakeRect(trigger, 400, 10, 100, 40);
    fakeRect(tooltip, 0, 0, 120, 30);
    const instance = createTooltip({ trigger, tooltip, offset: 4 });

    trigger.focus();
    expect(tooltip.getAttribute("data-side")).toBe("bottom");
    expect(tooltip.style.top).toBe("54px");

    fakeRect(trigger, 400, 300, 100, 40);
    document.dispatchEvent(new Event("scroll"));
    expect(tooltip.getAttribute("data-side")).toBe("top");
    window.dispatchEvent(new Event("resize"));
    expect(tooltip.style.top).toBe("266px");

    fakeRect(trigger, 400, 310, 100, 40);
    document.body.dispatchEvent(new Event("animationend", { bubbles: true }));
    expect(tooltip.style.top).toBe("276px");

    instance.setPlacement("right-start");
    expect(instance.update()).toMatchObject({ side: "right", align: "start", x: 504, y: 310 });
  });

  it("reads the gap from --mild-tooltip-offset, in px or rem", () => {
    const { trigger, tooltip } = mount();
    fakeRect(trigger, 400, 300, 100, 40);
    fakeRect(tooltip, 0, 0, 120, 30);
    const instance = createTooltip({ trigger, tooltip });
    trigger.focus();

    tooltip.style.setProperty("--mild-tooltip-offset", "12px");
    expect(instance.update()?.y).toBe(258);
    tooltip.style.setProperty("--mild-tooltip-offset", "1rem");
    document.documentElement.style.fontSize = "10px";
    expect(instance.update()?.y).toBe(260);
    document.documentElement.style.fontSize = "";
  });

  it("positions an arrow", () => {
    const { trigger, tooltip } = mount();
    const arrow = document.createElement("span");
    tooltip.append(arrow);
    fakeRect(trigger, 400, 300, 100, 40);
    fakeRect(tooltip, 0, 0, 120, 30);
    fakeRect(arrow, 0, 0, 10, 5);
    createTooltip({ trigger, tooltip, arrow });

    trigger.focus();
    expect(arrow.style.left).toBe("55px");
  });

  it("places nothing while hidden or closed, or with position: false", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip });
    expect(instance.update()).toBeNull();

    tooltip.hidden = true;
    trigger.focus();
    expect(instance.update()).toBeNull();
    expect(tooltip.hasAttribute("data-side")).toBe(false);

    tooltip.hidden = false;
    expect(instance.update()).not.toBeNull();

    const other = mount();
    const unplaced = createTooltip({ ...other, position: false });
    other.trigger.focus();
    expect(unplaced.isOpen()).toBe(true);
    expect(unplaced.update()).toBeNull();
    expect(other.tooltip.style.left).toBe("");
  });
});

describe("createTooltip: on the overlay stack", () => {
  it("an open tooltip inside a dialog takes the first Escape, the dialog the next", async () => {
    const { createDialog } = await import("./dialog");
    const dialogElement = document.createElement("div");
    const { trigger, tooltip } = mount();
    dialogElement.append(trigger, tooltip);
    document.body.append(dialogElement);
    const instance = createTooltip({ trigger, tooltip });
    const onClose = vi.fn();
    // The dialog focuses its first tabbable element, the trigger: the tooltip shows on top.
    const dialog = createDialog({ element: dialogElement, onClose });

    expect(document.activeElement).toBe(trigger);
    expect(instance.isOpen()).toBe(true);

    press("Escape");
    expect(instance.isOpen()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();

    press("Escape");
    expect(onClose).toHaveBeenCalledTimes(1);
    dialog.destroy();
  });

  it("hides on a click outside, but not on its trigger", () => {
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip });
    trigger.focus();

    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(instance.isOpen()).toBe(true);
    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(instance.isOpen()).toBe(false);
  });

  it("leaves the stack when it hides or is destroyed", async () => {
    const { getOverlays } = await import("./overlay-stack");
    const { trigger, tooltip } = mount();
    const instance = createTooltip({ trigger, tooltip });
    instance.setOpen(true);
    expect(getOverlays().map((overlay) => overlay.element)).toEqual([tooltip]);
    instance.setOpen(false);
    expect(getOverlays()).toEqual([]);
    instance.setOpen(true);
    instance.destroy();
    expect(getOverlays()).toEqual([]);
  });
});
