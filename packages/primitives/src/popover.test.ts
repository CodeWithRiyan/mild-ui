import { afterEach, describe, expect, it, vi } from "vitest";
import { createPopover, type PopoverInstance, type PopoverOptions } from "./popover";
import { createDialog } from "./dialog";
import { getOverlays } from "./overlay-stack";

const created: PopoverInstance[] = [];

/** A trigger and a popover with a field and two buttons; shown synchronously by onOpenChange. */
function mount(options: Partial<PopoverOptions> = {}) {
  document.body.innerHTML = `
    <button id="before">Before</button>
    <button id="trigger">Filters</button>
    <button id="after">After</button>
    <div id="content" hidden>
      <input aria-label="Search" />
      <button>Apply</button>
      <button>Reset</button>
    </div>`;
  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const content = document.getElementById("content") as HTMLDivElement;
  const onOpenChange = vi.fn((open: boolean) => {
    content.hidden = !open;
  });
  const instance = createPopover({ trigger, content, onOpenChange, ...options });
  created.push(instance);
  const [search, apply, reset] = [
    content.querySelector("input")!,
    ...content.querySelectorAll("button"),
  ] as HTMLElement[];
  return { trigger, content, onOpenChange, instance, search, apply, reset };
}

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}
const click = (element: Element) =>
  element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("createPopover: ARIA wiring", () => {
  it("wires the trigger to the content", () => {
    const { trigger, content } = mount();
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-controls")).toBe("content");
    expect(content.getAttribute("role")).toBe("dialog");
    expect(content.getAttribute("tabindex")).toBe("-1");
  });

  it("gives the content an id and keeps its role", () => {
    document.body.innerHTML = `<button></button><div role="region"></div>`;
    const content = document.querySelector("div")!;
    created.push(createPopover({ trigger: document.querySelector("button")!, content }));
    expect(content.id).toMatch(/^mild-popover-\d+$/);
    expect(content.getAttribute("role")).toBe("region");
  });
});

describe("createPopover: open and close", () => {
  it("the trigger toggles it; opening moves focus in, closing gives it back", () => {
    const { trigger, content, onOpenChange, search } = mount();
    trigger.focus();
    click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(search);

    click(trigger);
    expect(content.hidden).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  it("Escape closes it and returns focus to the trigger", () => {
    const { trigger, content } = mount();
    click(trigger);
    press("Escape");
    expect(content.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("a click outside closes it, leaving focus where the click put it", () => {
    const { trigger, content } = mount();
    click(trigger);
    const after = document.getElementById("after")!;
    click(content);
    expect(content.hidden).toBe(false);
    after.focus();
    expect(content.hidden).toBe(true);
    click(trigger);
    click(document.body);
    expect(content.hidden).toBe(true);
  });

  it("can keep Escape and outside clicks from closing", () => {
    const { trigger, content } = mount({ closeOnEscape: false, closeOnOutsideClick: false });
    click(trigger);
    press("Escape");
    click(document.body);
    expect(content.hidden).toBe(false);
  });

  it("focuses initialFocus (an element or a getter), else the content itself", () => {
    const first = mount({ initialFocus: () => document.querySelectorAll("button")[3] });
    click(first.trigger);
    expect(document.activeElement).toBe(first.apply);
    first.instance.destroy();

    const second = mount({ initialFocus: null });
    second.content.innerHTML = "<p>Just text</p>";
    click(second.trigger);
    expect(document.activeElement).toBe(second.content);
  });

  it("setOpen syncs without calling back; update waits until the content is visible", () => {
    const { instance, content, onOpenChange, search } = mount();
    expect(instance.update()).toBeNull();
    instance.setOpen(true);
    instance.setOpen(true);
    expect(instance.update()).toBeNull();
    content.hidden = false;
    instance.setPlacement("top-start");
    expect(instance.update()?.align).toBe("start");
    expect(document.activeElement).toBe(search);
    instance.setOpen(false);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(getOverlays()).toEqual([]);
  });
});

describe("createPopover: focus", () => {
  it("without a trap, focus leaving the popover closes it", () => {
    const { trigger, content, reset } = mount();
    click(trigger);
    reset.focus();
    press("Tab");
    document.getElementById("after")!.focus();
    expect(content.hidden).toBe(true);
  });

  it("with trapFocus, Tab and Shift+Tab cycle inside, and focus is pulled back", () => {
    const { trigger, content, search, reset } = mount({ trapFocus: true });
    click(trigger);
    reset.focus();
    expect(press("Tab").defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(search);
    expect(press("Tab", { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(reset);
    expect(press("ArrowDown").defaultPrevented).toBe(false);

    document.getElementById("after")!.focus();
    expect(content.hidden).toBe(false);
    expect(document.activeElement).toBe(search);
  });

  it("with trapFocus and nothing tabbable, Tab keeps focus on the content", () => {
    const { trigger, content } = mount({ trapFocus: true });
    content.innerHTML = "<p>Just text</p>";
    click(trigger);
    press("Tab");
    expect(document.activeElement).toBe(content);
  });

  it("focus taken by an overlay opened on top is left alone", () => {
    const { trigger, content } = mount();
    click(trigger);
    const dialog = document.createElement("div");
    dialog.innerHTML = "<button>OK</button>";
    document.body.append(dialog);
    const instance = createDialog({ element: dialog });
    expect(content.hidden).toBe(false);
    instance.destroy();
  });
});

describe("createPopover: placement", () => {
  it("places the content below the trigger, with the offset from --mild-popover-offset", () => {
    const { trigger, content } = mount();
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 100,
      left: 100,
      top: 100,
      right: 180,
      bottom: 130,
      width: 80,
      height: 30,
      toJSON: () => ({}),
    });
    content.style.setProperty("--mild-popover-offset", "12px");
    click(trigger);
    expect(content.style.top).toBe("142px");
    expect(content.getAttribute("data-side")).toBe("bottom");
    content.style.setProperty("--mild-popover-offset", "0.5rem");
    document.documentElement.style.fontSize = "10px";
    window.dispatchEvent(new Event("resize"));
    expect(content.style.top).toBe("135px");
    content.style.removeProperty("--mild-popover-offset");
    document.dispatchEvent(new Event("scroll"));
    expect(content.style.top).toBe("138px");
    document.documentElement.style.fontSize = "";
  });

  it("an explicit offset wins", () => {
    const { trigger, content, instance } = mount({ offset: 0 });
    click(trigger);
    expect(instance.update()?.y).toBe(0);
    expect(content.style.top).toBe("0px");
  });
});
