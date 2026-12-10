import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMenu, type MenuInstance, type MenuOptions } from "./menu";
import { getOverlays } from "./overlay-stack";

/**
 * A menu button with: New, Open recent (submenu: a.txt, b.txt), Show grid (checkbox),
 * Small / Large (radios in a group), Delete (disabled), Duplicate. The caller's part (showing
 * the root menu, the items' state) is done synchronously in `onOpenChange` and click handlers.
 */
function mount(options: Partial<MenuOptions> = {}) {
  document.body.innerHTML = `
    <button id="before">Before</button>
    <button id="trigger">File</button>
    <button id="after">After</button>
    <div id="menu" hidden>
      <div role="menuitem">New</div>
      <div role="menuitem" aria-haspopup="menu" aria-controls="recent" aria-expanded="false">Open recent</div>
      <div role="menuitemcheckbox" aria-checked="false">Show grid</div>
      <div role="group" aria-label="Size">
        <div role="menuitemradio" aria-checked="true">Small</div>
        <div role="menuitemradio" aria-checked="false">Large</div>
      </div>
      <div role="menuitem" aria-disabled="true">Delete</div>
      <div role="menuitem" data-text-value="Duplicate">Duplicate ⌘D</div>
    </div>
    <div id="recent" role="menu" hidden>
      <div role="menuitem">a.txt</div>
      <div role="menuitem">b.txt</div>
    </div>`;
  const trigger = document.getElementById("trigger") as HTMLButtonElement;
  const menu = document.getElementById("menu") as HTMLDivElement;
  const recent = document.getElementById("recent") as HTMLDivElement;
  const item = (name: string) =>
    [...document.querySelectorAll<HTMLElement>("[role^=menuitem]")].find((element) =>
      element.textContent?.startsWith(name),
    )!;
  const clicks: string[] = [];
  for (const element of document.querySelectorAll<HTMLElement>("[role^=menuitem]")) {
    element.addEventListener("click", () => {
      clicks.push(element.textContent ?? "");
      if (element.getAttribute("role") === "menuitemcheckbox") {
        element.setAttribute(
          "aria-checked",
          String(element.getAttribute("aria-checked") !== "true"),
        );
      }
    });
  }
  const onOpenChange = vi.fn((open: boolean) => {
    menu.hidden = !open;
  });
  const onSelect = vi.fn();
  const instance = createMenu({ menu, trigger, onOpenChange, onSelect, ...options });
  created.push(instance);
  return { trigger, menu, recent, item, clicks, onOpenChange, onSelect, instance };
}

const created: MenuInstance[] = [];

function press(key: string, init: KeyboardEventInit = {}) {
  const target = document.activeElement ?? document.body;
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

const click = (element: Element) =>
  element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
const hover = (element: Element) =>
  element.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
const focused = () => document.activeElement?.textContent;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("createMenu: ARIA wiring", () => {
  it("wires the trigger to the menu", () => {
    const { trigger, menu } = mount();
    expect(menu.getAttribute("role")).toBe("menu");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-controls")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(menu.getAttribute("aria-labelledby")).toBe("trigger");
  });

  it("gives ids where missing and keeps an existing label", () => {
    document.body.innerHTML = `<button>Go</button><div aria-label="Actions"></div>`;
    const trigger = document.querySelector("button")!;
    const menu = document.querySelector("div")!;
    created.push(createMenu({ menu, trigger }));
    expect(menu.id).toMatch(/^mild-menu-\d+$/);
    expect(trigger.id).toBe(`${menu.id}-trigger`);
    expect(menu.hasAttribute("aria-labelledby")).toBe(false);
  });
});

describe("createMenu: opening from the button", () => {
  it("click (and so Enter / Space) opens on the first item; again closes", () => {
    const { trigger, menu, onOpenChange } = mount();
    trigger.focus();
    click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(menu.hidden).toBe(false);
    expect(focused()).toBe("New");

    click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("ArrowDown opens on the first item, ArrowUp on the last", () => {
    const { trigger } = mount();
    trigger.focus();
    expect(press("ArrowUp").defaultPrevented).toBe(true);
    expect(focused()).toBe("Duplicate ⌘D");

    // Already open: the arrow keys on the trigger go back into the menu.
    trigger.focus();
    press("ArrowDown");
    expect(focused()).toBe("New");
    trigger.focus();
    press("ArrowUp");
    expect(focused()).toBe("Duplicate ⌘D");
    // Other keys are the button's.
    trigger.focus();
    expect(press("a").defaultPrevented).toBe(false);
  });
});

describe("createMenu: moving in the menu", () => {
  it("ArrowDown / ArrowUp move through every item (disabled ones too) and wrap", () => {
    const { trigger } = mount();
    click(trigger);
    const seen = [focused()];
    for (let i = 0; i < 7; i++) {
      press("ArrowDown");
      seen.push(focused());
    }
    expect(seen).toEqual([
      "New",
      "Open recent",
      "Show grid",
      "Small",
      "Large",
      "Delete",
      "Duplicate ⌘D",
      "New",
    ]);
    press("ArrowUp");
    expect(focused()).toBe("Duplicate ⌘D");
  });

  it("Home / End (and PageUp / PageDown) jump to the ends", () => {
    const { trigger } = mount();
    click(trigger);
    press("End");
    expect(focused()).toBe("Duplicate ⌘D");
    press("Home");
    expect(focused()).toBe("New");
    press("PageDown");
    expect(focused()).toBe("Duplicate ⌘D");
    press("PageUp");
    expect(focused()).toBe("New");
  });

  it("stops at the ends with loop: false", () => {
    const { trigger } = mount({ loop: false });
    click(trigger);
    press("ArrowUp");
    expect(focused()).toBe("New");
    press("End");
    press("ArrowDown");
    expect(focused()).toBe("Duplicate ⌘D");
  });

  it("typeahead: moves to the next item starting with the typed text", () => {
    const { trigger } = mount();
    click(trigger);
    press("s");
    expect(focused()).toBe("Show grid");
    press("s");
    expect(focused()).toBe("Small");
    vi.advanceTimersByTime(500);
    press("d");
    expect(focused()).toBe("Delete");
    press("u");
    expect(focused()).toBe("Duplicate ⌘D");
    vi.advanceTimersByTime(500);
    press("x");
    expect(focused()).toBe("Duplicate ⌘D");
    // Modifier shortcuts are not typeahead.
    vi.advanceTimersByTime(500);
    expect(press("n", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(focused()).toBe("Duplicate ⌘D");
  });
});

describe("createMenu: activating items", () => {
  it("Enter activates a menuitem (its click), closes the menu and returns focus", () => {
    const { trigger, item, clicks, onSelect, onOpenChange } = mount();
    click(trigger);
    press("Enter");
    expect(clicks).toEqual(["New"]);
    expect(onSelect).toHaveBeenCalledWith(item("New"));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("Space toggles a checkbox item and keeps the menu open; Enter toggles and closes", () => {
    const { trigger, item, menu } = mount();
    click(trigger);
    item("Show grid").focus();
    press(" ");
    expect(item("Show grid").getAttribute("aria-checked")).toBe("true");
    expect(menu.hidden).toBe(false);
    press("Enter");
    expect(item("Show grid").getAttribute("aria-checked")).toBe("false");
    expect(menu.hidden).toBe(true);
  });

  it("Space on a plain item activates and closes", () => {
    const { trigger, clicks, menu } = mount();
    click(trigger);
    press(" ");
    expect(clicks).toEqual(["New"]);
    expect(menu.hidden).toBe(true);
  });

  it("disabled items are focusable but do nothing", () => {
    const { trigger, item, clicks, menu } = mount();
    click(trigger);
    item("Delete").focus();
    press("Enter");
    press(" ");
    expect(clicks).toEqual([]);
    // A pointer click reaches the item (the caller ignores it), but does not close the menu.
    click(item("Delete"));
    expect(menu.hidden).toBe(false);
  });

  it("an item whose click handler prevents the default keeps the menu open", () => {
    const { trigger, item, menu, onSelect } = mount();
    item("New").addEventListener("click", (event) => event.preventDefault());
    click(trigger);
    press("Enter");
    expect(menu.hidden).toBe(false);
    click(item("New"));
    expect(menu.hidden).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Enter on nothing in particular (the menu itself) does nothing", () => {
    const { trigger, menu, clicks } = mount();
    click(trigger);
    menu.focus();
    expect(press("Enter").defaultPrevented).toBe(false);
    press("ArrowDown");
    expect(focused()).toBe("New");
    menu.focus();
    press("ArrowUp");
    expect(focused()).toBe("Duplicate ⌘D");
    expect(clicks).toEqual([]);
  });
});

describe("createMenu: submenus", () => {
  it("ArrowRight opens the submenu on its first item, ArrowLeft closes it back to its item", () => {
    const { trigger, item, recent } = mount();
    click(trigger);
    press("ArrowDown");
    expect(focused()).toBe("Open recent");
    press("ArrowRight");
    expect(recent.hidden).toBe(false);
    expect(item("Open recent").getAttribute("aria-expanded")).toBe("true");
    expect(focused()).toBe("a.txt");
    press("ArrowDown");
    expect(focused()).toBe("b.txt");

    press("ArrowLeft");
    expect(recent.hidden).toBe(true);
    expect(item("Open recent").getAttribute("aria-expanded")).toBe("false");
    expect(focused()).toBe("Open recent");
  });

  it("Enter and Space open a submenu too; ArrowRight elsewhere and ArrowLeft at the root do nothing", () => {
    const { trigger, item, recent, menu } = mount();
    click(trigger);
    press("ArrowRight");
    expect(recent.hidden).toBe(true);
    press("ArrowLeft");
    expect(menu.hidden).toBe(false);
    item("Open recent").focus();
    press("Enter");
    expect(focused()).toBe("a.txt");
    press("ArrowLeft");
    press(" ");
    expect(focused()).toBe("a.txt");
  });

  it("Escape closes the innermost menu only", () => {
    const { trigger, recent, menu } = mount();
    click(trigger);
    press("ArrowDown");
    press("ArrowRight");
    press("Escape");
    expect(recent.hidden).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(focused()).toBe("Open recent");
    press("Escape");
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("activating a submenu item closes every menu", () => {
    const { trigger, recent, menu, clicks } = mount();
    click(trigger);
    press("ArrowDown");
    press("ArrowRight");
    press("Enter");
    expect(clicks).toEqual(["a.txt"]);
    expect(recent.hidden).toBe(true);
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    expect(getOverlays()).toEqual([]);
  });
});

describe("createMenu: leaving", () => {
  it("Tab closes every menu and lets focus move on from the trigger", () => {
    const { trigger, menu } = mount();
    click(trigger);
    press("ArrowDown");
    press("ArrowRight");
    const event = press("Tab");
    expect(event.defaultPrevented).toBe(false);
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it("a click outside closes every menu, without taking focus back", () => {
    const { trigger, menu, recent } = mount();
    click(trigger);
    press("ArrowDown");
    press("ArrowRight");
    const after = document.getElementById("after")!;
    after.focus();
    click(after);
    expect(recent.hidden).toBe(true);
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(after);
  });

  it("close() closes and returns focus; setOpen syncs without calling back", () => {
    const { trigger, menu, instance, onOpenChange } = mount();
    instance.setOpen(true);
    expect(onOpenChange).not.toHaveBeenCalled();
    menu.hidden = false;
    instance.update();
    expect(focused()).toBe("New");
    instance.setOpen(true);
    instance.close();
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(document.activeElement).toBe(trigger);
    instance.close();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    instance.setOpen(false);
    expect(instance.isOpen()).toBe(false);
  });

  it("update() places nothing while closed or hidden", () => {
    const { instance, menu } = mount();
    expect(instance.update()).toBeNull();
    instance.setOpen(true);
    expect(instance.update()).toBeNull();
    menu.hidden = false;
    instance.setPlacement("top-end");
    expect(instance.update()?.placement).toMatch(/^(top|bottom)-end$/);
  });
});

describe("createMenu: pointer", () => {
  it("hovering focuses an item and opens its submenu; another item closes it", () => {
    const { trigger, item, recent } = mount();
    click(trigger);
    hover(item("Open recent"));
    expect(focused()).toBe("Open recent");
    expect(recent.hidden).toBe(false);
    hover(item("a.txt"));
    expect(focused()).toBe("a.txt");
    hover(item("Show grid"));
    expect(recent.hidden).toBe(true);
    hover(document.getElementById("menu")!);
  });

  it("clicking a plain item selects and closes; a checkbox item stays; a submenu item opens", () => {
    const { trigger, item, menu, recent, onSelect } = mount();
    click(trigger);
    click(item("Show grid"));
    expect(item("Show grid").getAttribute("aria-checked")).toBe("true");
    expect(menu.hidden).toBe(false);
    click(item("Open recent"));
    expect(recent.hidden).toBe(false);
    expect(focused()).toBe("a.txt");
    click(item("b.txt"));
    expect(onSelect).toHaveBeenLastCalledWith(item("b.txt"));
    expect(menu.hidden).toBe(true);
    click(menu);
  });
});

describe("createMenu: context menu", () => {
  function mountContext() {
    const parts = mount({ trigger: null });
    const area = document.createElement("div");
    document.body.append(area);
    created.pop()!.destroy();
    const instance = createMenu({
      menu: parts.menu,
      contextTarget: area,
      onOpenChange: parts.onOpenChange,
    });
    created.push(instance);
    return { ...parts, area, instance };
  }

  it("opens at the pointer on contextmenu and focuses the first item", () => {
    const { area, menu } = mountContext();
    document.getElementById("before")!.focus();
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: 120,
      clientY: 80,
    });
    area.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(menu.style.left).toBe("120px");
    expect(menu.style.top).toBe("80px");
    expect(focused()).toBe("New");

    // Another right click in the area moves it; Escape closes and goes back where focus was.
    area.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 30, clientY: 40 }),
    );
    expect(menu.style.left).toBe("30px");
    press("Escape");
    expect(menu.hidden).toBe(true);
    expect(document.activeElement?.id).toBe("before");
  });

  it("the menu key (no pointer position) opens at the focused element", () => {
    const { area, menu } = mountContext();
    vi.spyOn(area, "getBoundingClientRect").mockReturnValue({
      left: 10,
      top: 20,
      bottom: 50,
      right: 110,
      width: 100,
      height: 30,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    area.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(menu.style.left).toBe("10px");
    expect(menu.style.top).toBe("50px");
  });

  it("the menu key and Shift+F10 open it at the focused element", () => {
    const { area, menu, onOpenChange } = mountContext();
    const file = document.createElement("button");
    area.append(file);
    vi.spyOn(file, "getBoundingClientRect").mockReturnValue({
      left: 40,
      top: 60,
      bottom: 90,
      right: 140,
      width: 100,
      height: 30,
      x: 40,
      y: 60,
      toJSON: () => ({}),
    });
    file.focus();
    expect(press("ContextMenu").defaultPrevented).toBe(true);
    expect(menu.style.left).toBe("40px");
    expect(menu.style.top).toBe("90px");
    expect(focused()).toBe("New");
    press("Escape");
    expect(document.activeElement).toBe(file);
    press("F10", { shiftKey: true });
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    press("Escape");
    expect(press("F10").defaultPrevented).toBe(false);
    expect(menu.hidden).toBe(true);
  });

  it("a right click elsewhere closes it", () => {
    const { area, menu, onOpenChange } = mountContext();
    area.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 5, clientY: 5 }),
    );
    menu
      .querySelector<HTMLElement>("[role=menuitem]")!
      .dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(menu.hidden).toBe(false);
    document
      .getElementById("after")!
      .dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(menu.hidden).toBe(true);
  });
});

describe("createMenu: details", () => {
  it("follows scrolling and reads the gap from --mild-menu-offset (px or rem)", () => {
    const { trigger, menu } = mount();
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
    click(trigger);
    expect(menu.style.top).toBe("134px");
    menu.style.setProperty("--mild-menu-offset", "10px");
    document.dispatchEvent(new Event("scroll"));
    expect(menu.style.top).toBe("140px");
    menu.style.setProperty("--mild-menu-offset", "1rem");
    document.documentElement.style.fontSize = "20px";
    window.dispatchEvent(new Event("resize"));
    expect(menu.style.top).toBe("150px");
    document.documentElement.style.fontSize = "";
  });

  it("a click outside with only the root open closes it", () => {
    const { trigger, menu } = mount();
    click(trigger);
    click(document.getElementById("before")!);
    expect(menu.hidden).toBe(true);
  });

  it("a context menu opened by setOpen, without a point, is not placed", () => {
    const parts = mount({ trigger: null });
    parts.instance.setOpen(true);
    parts.menu.hidden = false;
    expect(parts.instance.update()).toBeNull();
    expect(focused()).toBe("New");
  });

  it("a disabled submenu item does not open its submenu; opening another closes the first", () => {
    document.body.innerHTML = `
      <button id="t">Edit</button>
      <div id="m" hidden>
        <div role="menuitem" aria-haspopup="menu" aria-controls="s1">Share</div>
        <div role="menuitem" aria-haspopup="menu" aria-controls="s2">Export</div>
        <div role="menuitem" aria-haspopup="menu" aria-controls="s3" aria-disabled="true">Locked</div>
        <div role="menuitem" aria-haspopup="menu" aria-controls="missing">Broken</div>
        <div role="menuitem" aria-haspopup="menu">Nowhere</div>
      </div>
      <div id="s1" role="menu" hidden><div role="menuitem">Mail</div></div>
      <div id="s2" role="menu" hidden><div role="menuitem">PDF</div></div>
      <div id="s3" role="menu" hidden><div role="menuitem">Secret</div></div>`;
    const menu = document.getElementById("m")!;
    const instance = createMenu({
      menu,
      trigger: document.getElementById("t"),
      onOpenChange: (open) => (menu.hidden = !open),
    });
    created.push(instance);
    click(document.getElementById("t")!);
    press("ArrowRight");
    expect(focused()).toBe("Mail");
    press("ArrowLeft");
    press("ArrowDown");
    press("ArrowRight");
    expect(focused()).toBe("PDF");
    expect(document.getElementById("s1")!.hidden).toBe(true);
    press("ArrowLeft");
    // Re-opening an open submenu keeps it; moving on with the keyboard closes it.
    hover(document.querySelector("[aria-controls=s2]")!);
    hover(document.querySelector("[aria-controls=s2]")!);
    expect(document.getElementById("s2")!.hidden).toBe(false);
    for (const name of ["Locked", "Broken", "Nowhere"]) {
      press("ArrowDown");
      expect(focused()).toBe(name);
      press("ArrowRight");
      expect(focused()).toBe(name);
    }
    expect(document.getElementById("s3")!.hidden).toBe(true);
    expect(document.getElementById("s2")!.hidden).toBe(true);
  });
});
