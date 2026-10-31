import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMenu, type MenuInstance, type MenuOptions } from "./menu";

const MARKUP = `
  <div role="menu" id="root">
    <div role="menuitem" id="cut">Cut</div>
    <div role="menuitem" id="copy" aria-disabled="true">Copy</div>
    <div role="menuitem" id="paste">Paste</div>
    <div role="menuitemcheckbox" id="bold" aria-checked="false" data-keep-open>Bold</div>
    <div role="none">
      <div role="menuitem" id="more" aria-haspopup="menu" aria-expanded="false">More</div>
      <div role="menu" id="sub" hidden>
        <div role="menuitem" id="export">Export</div>
        <div role="menuitem" id="share" aria-haspopup="menu" aria-expanded="false">Share</div>
        <div role="menu" id="subsub" hidden>
          <div role="menuitem" id="mail">Mail</div>
        </div>
      </div>
    </div>
    <div role="menuitem" id="print">Print</div>
  </div>`;

let trigger: HTMLButtonElement;
let menu: HTMLElement;
let instance: MenuInstance | null = null;

const $ = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing #${id}`);
  return found;
};
const key = (target: HTMLElement, name: string, init: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

function setup(
  options: Partial<MenuOptions> = {},
): MenuOptions["onClose"] & ReturnType<typeof vi.fn> {
  trigger = document.createElement("button");
  const holder = document.createElement("div");
  holder.innerHTML = MARKUP;
  document.body.append(trigger, holder);
  trigger.focus();
  menu = $("root");
  const onClose = vi.fn();
  instance = createMenu({ menu, trigger, onClose, ...options });
  return onClose;
}

beforeEach(() => document.body.replaceChildren());
afterEach(() => {
  instance?.destroy();
  instance = null;
  vi.useRealTimers();
});

describe("createMenu setup", () => {
  it("sets the menu role and focuses the first enabled item by default", () => {
    setup();
    expect(menu.getAttribute("role")).toBe("menu");
    expect(document.activeElement).toBe($("cut"));
  });

  it("can start on the last item or on the menu itself", () => {
    setup({ initialFocus: "last" });
    expect(document.activeElement).toBe($("print"));
    instance?.destroy();
    document.body.replaceChildren();
    setup({ initialFocus: "menu" });
    expect(document.activeElement).toBe(menu);
    expect(menu.getAttribute("tabindex")).toBe("-1");
  });

  it("marks the focused item with data-highlighted", () => {
    setup();
    expect($("cut").hasAttribute("data-highlighted")).toBe(true);
    $("paste").focus();
    expect($("cut").hasAttribute("data-highlighted")).toBe(false);
    expect($("paste").hasAttribute("data-highlighted")).toBe(true);
  });

  it("returns focus to the trigger on destroy", () => {
    setup();
    instance?.destroy();
    expect(document.activeElement).toBe(trigger);
  });

  it("does not steal focus on destroy when focus moved elsewhere", () => {
    setup();
    const other = document.createElement("input");
    document.body.append(other);
    other.focus();
    instance?.destroy();
    expect(document.activeElement).toBe(other);
  });
});

describe("createMenu keyboard (APG menu)", () => {
  it("ArrowDown/ArrowUp move and wrap, skipping disabled items", () => {
    setup();
    key($("cut"), "ArrowDown");
    expect(document.activeElement).toBe($("paste"));
    key($("paste"), "ArrowUp");
    expect(document.activeElement).toBe($("cut"));
    key($("cut"), "ArrowUp");
    expect(document.activeElement).toBe($("print"));
    key($("print"), "ArrowDown");
    expect(document.activeElement).toBe($("cut"));
  });

  it("ArrowDown from the menu itself starts at the first item, ArrowUp at the last", () => {
    setup({ initialFocus: "menu" });
    key(menu, "ArrowDown");
    expect(document.activeElement).toBe($("cut"));
    menu.focus();
    key(menu, "ArrowUp");
    expect(document.activeElement).toBe($("print"));
  });

  it("Home and End jump to the first and last enabled items", () => {
    setup();
    key($("cut"), "End");
    expect(document.activeElement).toBe($("print"));
    key($("print"), "Home");
    expect(document.activeElement).toBe($("cut"));
  });

  it("typeahead moves to the next item starting with the typed text", () => {
    setup();
    key($("cut"), "p");
    expect(document.activeElement).toBe($("paste"));
    key($("paste"), "p");
    expect(document.activeElement).toBe($("print"));
    key($("print"), "p");
    expect(document.activeElement).toBe($("paste"));
  });

  it("typeahead accumulates characters within the timeout and resets after it", () => {
    vi.useFakeTimers();
    setup();
    key($("cut"), "p");
    key($("paste"), "r");
    expect(document.activeElement).toBe($("print"));
    vi.advanceTimersByTime(1000);
    key($("print"), "c");
    expect(document.activeElement).toBe($("cut"));
  });

  it("typeahead ignores modified keys and unmatched text", () => {
    setup();
    key($("cut"), "p", { ctrlKey: true });
    key($("cut"), "z");
    expect(document.activeElement).toBe($("cut"));
  });

  it("Enter and Space activate the focused item and close the menu", () => {
    const onClose = setup();
    const clicked = vi.fn();
    $("paste").addEventListener("click", clicked);
    key($("paste"), "Enter");
    key($("paste"), " ");
    expect(clicked).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledWith("select");
  });

  it("a click selects an item, but not a disabled one", () => {
    const onClose = setup();
    $("copy").click();
    expect(onClose).not.toHaveBeenCalled();
    $("paste").click();
    expect(onClose).toHaveBeenCalledWith("select");
  });

  it("an item marked data-keep-open leaves the menu open", () => {
    const onClose = setup();
    $("bold").click();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("Escape closes the menu", () => {
    const onClose = setup();
    const event = key($("cut"), "Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledWith("escape");
  });

  it("Tab closes the menu and keeps the browser from moving focus into the page", () => {
    const onClose = setup();
    const event = key($("cut"), "Tab");
    expect(event.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledWith("tab");
  });

  it("other keys do nothing", () => {
    const onClose = setup();
    const event = key($("cut"), "F2");
    expect(event.defaultPrevented).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("createMenu submenus", () => {
  it("ArrowRight opens the submenu and focuses its first item", () => {
    setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    expect($("sub").hidden).toBe(false);
    expect($("more").getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe($("export"));
  });

  it("Enter on a submenu trigger opens it instead of selecting", () => {
    const onClose = setup();
    $("more").focus();
    key($("more"), "Enter");
    expect($("sub").hidden).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("ArrowLeft closes the submenu and returns focus to its trigger", () => {
    setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    key($("export"), "ArrowLeft");
    expect($("sub").hidden).toBe(true);
    expect($("more").getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe($("more"));
  });

  it("Escape in a submenu closes only that submenu", () => {
    const onClose = setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    key($("export"), "Escape");
    expect($("sub").hidden).toBe(true);
    expect(document.activeElement).toBe($("more"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closing a submenu closes the ones nested in it", () => {
    vi.useFakeTimers();
    setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    key($("export"), "ArrowDown");
    key($("share"), "ArrowRight");
    expect($("subsub").hidden).toBe(false);
    $("print").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    vi.advanceTimersByTime(100);
    expect($("sub").hidden).toBe(true);
    expect($("subsub").hidden).toBe(true);
  });

  it("ArrowLeft in a nested submenu closes only that level", () => {
    setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    key($("export"), "ArrowDown");
    key($("share"), "ArrowRight");
    key($("mail"), "ArrowLeft");
    expect($("subsub").hidden).toBe(true);
    expect($("sub").hidden).toBe(false);
    expect(document.activeElement).toBe($("share"));
  });

  it("arrows navigate inside the submenu only", () => {
    setup();
    $("more").focus();
    key($("more"), "ArrowRight");
    key($("export"), "ArrowDown");
    expect(document.activeElement).toBe($("share"));
  });

  it("ArrowRight on an ordinary item does nothing", () => {
    setup();
    key($("cut"), "ArrowRight");
    expect(document.activeElement).toBe($("cut"));
  });

  it("ArrowLeft in the root menu does nothing", () => {
    const onClose = setup();
    key($("cut"), "ArrowLeft");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("swaps the arrows in a right-to-left menu", () => {
    setup();
    menu.dir = "rtl";
    $("more").focus();
    key($("more"), "ArrowRight");
    expect($("sub").hidden).toBe(true);
    key($("more"), "ArrowLeft");
    expect($("sub").hidden).toBe(false);
    key($("export"), "ArrowRight");
    expect($("sub").hidden).toBe(true);
  });

  it("a click on a submenu trigger opens it and keeps the menu open", () => {
    const onClose = setup();
    $("more").click();
    expect($("sub").hidden).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("selecting an item inside a submenu closes the whole menu", () => {
    const onClose = setup();
    $("more").click();
    $("export").click();
    expect(onClose).toHaveBeenCalledWith("select");
  });

  it("positions the submenu and cleans up when it closes", () => {
    const cleanup = vi.fn();
    const positionSub = vi.fn(() => cleanup);
    setup({ positionSub });
    $("more").focus();
    key($("more"), "ArrowRight");
    expect(positionSub).toHaveBeenCalledWith($("more"), $("sub"));
    key($("export"), "ArrowLeft");
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("destroy closes submenus and runs their cleanup", () => {
    const cleanup = vi.fn();
    setup({ positionSub: () => cleanup });
    $("more").click();
    instance?.destroy();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it("hovering a submenu trigger opens it after the delay; hovering another item closes it", () => {
    vi.useFakeTimers();
    setup({ hoverDelay: 100 });
    $("more").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    expect($("sub").hidden).toBe(true);
    vi.advanceTimersByTime(100);
    expect($("sub").hidden).toBe(false);
    expect(document.activeElement).toBe($("more"));
    $("export").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    vi.advanceTimersByTime(100);
    expect($("sub").hidden).toBe(false);
    $("print").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    vi.advanceTimersByTime(100);
    expect($("sub").hidden).toBe(true);
    expect(document.activeElement).toBe($("print"));
  });

  it("hovering a disabled item or the menu background does nothing", () => {
    vi.useFakeTimers();
    setup();
    $("copy").dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    menu.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    vi.advanceTimersByTime(500);
    expect(document.activeElement).toBe($("cut"));
  });
});
