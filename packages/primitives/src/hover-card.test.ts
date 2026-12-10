import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHoverCard, type HoverCardInstance, type HoverCardOptions } from "./hover-card";
import { getOverlays } from "./overlay-stack";

const created: HoverCardInstance[] = [];

function mount(options: Partial<HoverCardOptions> = {}) {
  document.body.innerHTML = `
    <a id="trigger" href="/people/ada">@ada</a>
    <div id="card" hidden>Ada Lovelace, mathematician</div>
    <button id="elsewhere">Elsewhere</button>`;
  const trigger = document.getElementById("trigger") as HTMLAnchorElement;
  const content = document.getElementById("card") as HTMLDivElement;
  const onOpenChange = vi.fn((open: boolean) => {
    content.hidden = !open;
  });
  const instance = createHoverCard({ trigger, content, onOpenChange, ...options });
  created.push(instance);
  return { trigger, content, onOpenChange, instance };
}

const mouse = (element: Element, type: "mouseenter" | "mouseleave") =>
  element.dispatchEvent(new MouseEvent(type));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("createHoverCard: pointer", () => {
  it("opens 700ms after the pointer enters and closes 300ms after it leaves", () => {
    const { trigger, instance, onOpenChange } = mount();
    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(699);
    expect(instance.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(instance.isOpen()).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    mouse(trigger, "mouseleave");
    vi.advanceTimersByTime(299);
    expect(instance.isOpen()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(instance.isOpen()).toBe(false);
  });

  it("does not open when the pointer only passes by", () => {
    const { trigger, onOpenChange } = mount();
    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(400);
    mouse(trigger, "mouseleave");
    vi.advanceTimersByTime(2000);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("stays open while the pointer is on the card, and when it comes back in time", () => {
    const { trigger, content, instance } = mount({ openDelay: 0 });
    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(0);
    mouse(trigger, "mouseleave");
    mouse(content, "mouseenter");
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(true);

    mouse(content, "mouseleave");
    vi.advanceTimersByTime(200);
    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(true);
  });
});

describe("createHoverCard: keyboard and dismissal", () => {
  it("opens at once on focus, stays while focused, closes on blur", () => {
    const { trigger, instance } = mount();
    trigger.focus();
    expect(instance.isOpen()).toBe(true);
    mouse(trigger, "mouseleave");
    vi.advanceTimersByTime(1000);
    expect(instance.isOpen()).toBe(true);
    trigger.blur();
    expect(instance.isOpen()).toBe(false);
  });

  it("Escape and a click outside close it; it never takes focus", () => {
    const { trigger, instance } = mount();
    trigger.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(instance.isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);

    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(700);
    document.getElementById("elsewhere")!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(instance.isOpen()).toBe(false);
  });

  it("adds no ARIA relation to the trigger", () => {
    const { trigger } = mount();
    trigger.focus();
    expect(trigger.getAttributeNames().sort()).toEqual(["href", "id"]);
  });
});

describe("createHoverCard: imperative API and placement", () => {
  it("setOpen syncs without calling back and cancels a pending change", () => {
    const { trigger, instance, onOpenChange, content } = mount();
    mouse(trigger, "mouseenter");
    instance.setOpen(false);
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).not.toHaveBeenCalled();
    instance.setOpen(true);
    instance.setOpen(true);
    expect(getOverlays().map((overlay) => overlay.element)).toEqual([content]);
    instance.setOpen(false);
    expect(getOverlays()).toEqual([]);
  });

  it("places the card once visible, with the offset from --mild-hover-card-offset", () => {
    const { trigger, content, instance } = mount();
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 100,
      left: 100,
      top: 100,
      right: 140,
      bottom: 120,
      width: 40,
      height: 20,
      toJSON: () => ({}),
    });
    expect(instance.update()).toBeNull();
    trigger.focus();
    expect(content.style.top).toBe("128px");
    content.style.setProperty("--mild-hover-card-offset", "1rem");
    document.documentElement.style.fontSize = "10px";
    document.dispatchEvent(new Event("scroll"));
    expect(content.style.top).toBe("130px");
    content.style.setProperty("--mild-hover-card-offset", "2px");
    window.dispatchEvent(new Event("resize"));
    expect(content.style.top).toBe("122px");
    instance.setPlacement("right");
    expect(instance.update()?.side).toBe("right");
    document.documentElement.style.fontSize = "";
  });

  it("an explicit offset wins; destroy removes the listeners", () => {
    const { trigger, instance, onOpenChange } = mount({ offset: 0 });
    trigger.focus();
    expect(instance.update()?.y).toBe(0);
    instance.destroy();
    mouse(trigger, "mouseenter");
    vi.advanceTimersByTime(1000);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });
});
