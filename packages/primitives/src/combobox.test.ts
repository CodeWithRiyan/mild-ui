import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCombobox, filterOptions, type ComboboxInstance } from "./combobox";

const LIST = `
  <div id="list">
    <div role="option" id="apple" data-value="apple">Apple</div>
    <div role="option" id="banana" data-value="banana" aria-disabled="true">Banana</div>
    <div role="option" id="cherry" data-value="cherry">Cherry</div>
    <div role="option" id="plain">Durian</div>
  </div>`;

let input: HTMLInputElement;
let host: HTMLElement;
let open: boolean;
let instance: ComboboxInstance | null = null;
const onOpenChange = vi.fn();
const onSelect = vi.fn();
const onActiveChange = vi.fn();

const $ = (id: string): HTMLElement => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing #${id}`);
  return found;
};
const key = (name: string, init: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  input.dispatchEvent(event);
  return event;
};
/** Mirrors a framework: the open request flips the state, then the list is (re)rendered. */
const setOpen = (next: boolean): void => {
  open = next;
  host.innerHTML = next ? LIST : "";
  instance?.refresh();
};

function setup(options: { autoHighlight?: boolean; loop?: boolean } = {}): void {
  input = document.createElement("input");
  host = document.createElement("div");
  document.body.append(input, host);
  open = false;
  onOpenChange.mockImplementation((next: boolean) => setOpen(next));
  instance = createCombobox({
    input,
    getList: () => document.getElementById("list"),
    listId: "list",
    isOpen: () => open,
    onOpenChange,
    onSelect,
    onActiveChange,
    ...options,
  });
}

beforeEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
  setup();
});
afterEach(() => {
  instance?.destroy();
  instance = null;
});

describe("createCombobox: roles and state", () => {
  it("makes the input a combobox that points at its list", () => {
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-autocomplete")).toBe("list");
    expect(input.getAttribute("aria-haspopup")).toBe("listbox");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("aria-controls")).toBe(false);
    expect(input.getAttribute("autocomplete")).toBe("off");
  });

  it("reports expanded, controls and the listbox role when open", () => {
    setOpen(true);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe("list");
    expect($("list").getAttribute("role")).toBe("listbox");
    expect($("plain").id).toBe("plain");
  });

  it("gives options without an id one", () => {
    setOpen(true);
    host.innerHTML = '<div id="list"><div role="option">Plain</div></div>';
    instance?.refresh();
    expect(host.querySelector("[role=option]")?.id).toMatch(/^mild-combobox-option-/);
  });
});

describe("createCombobox: keyboard (APG combobox, list autocomplete)", () => {
  it("ArrowDown opens the list and activates the first enabled option", () => {
    const event = key("ArrowDown");
    expect(event.defaultPrevented).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(input.getAttribute("aria-activedescendant")).toBe("apple");
    expect($("apple").getAttribute("data-active")).toBe("true");
    expect(onActiveChange).toHaveBeenLastCalledWith("apple");
  });

  it("ArrowUp opens the list and activates the last option", () => {
    key("ArrowUp");
    expect(input.getAttribute("aria-activedescendant")).toBe("plain");
    expect(instance?.getActiveValue()).toBe("Durian");
  });

  it("Alt+ArrowDown opens without activating", () => {
    key("ArrowDown", { altKey: true });
    expect(open).toBe(true);
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("moves with the arrows, skipping disabled options, without wrapping", () => {
    key("ArrowDown");
    key("ArrowDown");
    expect(instance?.getActiveValue()).toBe("cherry");
    key("ArrowDown");
    key("ArrowDown");
    expect(instance?.getActiveValue()).toBe("Durian");
    key("ArrowUp");
    expect(instance?.getActiveValue()).toBe("cherry");
    key("ArrowUp");
    key("ArrowUp");
    expect(instance?.getActiveValue()).toBe("apple");
  });

  it("wraps around when loop is on", () => {
    instance?.destroy();
    document.body.replaceChildren();
    setup({ loop: true });
    key("ArrowDown");
    key("ArrowUp");
    expect(instance?.getActiveValue()).toBe("Durian");
    key("ArrowDown");
    expect(instance?.getActiveValue()).toBe("apple");
  });

  it("Enter selects the active option", () => {
    key("ArrowDown");
    const event = key("Enter");
    expect(event.defaultPrevented).toBe(true);
    expect(onSelect).toHaveBeenCalledWith("apple");
  });

  it("Enter without an active option is left alone so a form can submit", () => {
    setOpen(true);
    const event = key("Enter");
    expect(event.defaultPrevented).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Enter while closed does nothing", () => {
    const event = key("Enter");
    expect(event.defaultPrevented).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Escape closes an open list", () => {
    setOpen(true);
    const event = key("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(open).toBe(false);
  });

  it("Escape while closed is left to the page", () => {
    expect(key("Escape").defaultPrevented).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("Tab closes the list and keeps the default focus move", () => {
    setOpen(true);
    const event = key("Tab");
    expect(event.defaultPrevented).toBe(false);
    expect(open).toBe(false);
  });

  it("Tab while closed does nothing", () => {
    key("Tab");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("ignores other keys, so Home and End keep moving the caret", () => {
    setOpen(true);
    expect(key("Home").defaultPrevented).toBe(false);
    expect(key("End").defaultPrevented).toBe(false);
    expect(key("a").defaultPrevented).toBe(false);
  });
});

describe("createCombobox: typing and refresh", () => {
  it("typing opens the list", () => {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("typing in an open list does not ask to open again", () => {
    setOpen(true);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the active option across a refresh and drops it when it is gone", () => {
    key("ArrowDown");
    instance?.refresh();
    expect(instance?.getActiveValue()).toBe("apple");
    host.innerHTML = '<div id="list"><div role="option" data-value="fig">Fig</div></div>';
    instance?.refresh();
    expect(instance?.getActiveValue()).toBeNull();
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("highlights the first enabled option on refresh when autoHighlight is on", () => {
    instance?.destroy();
    document.body.replaceChildren();
    setup({ autoHighlight: true });
    setOpen(true);
    expect(instance?.getActiveValue()).toBe("apple");
    host.innerHTML = '<div id="list"><div role="option" data-value="fig">Fig</div></div>';
    instance?.refresh();
    expect(instance?.getActiveValue()).toBe("fig");
  });

  it("clears the active option when the list closes", () => {
    key("ArrowDown");
    setOpen(false);
    expect(instance?.getActiveValue()).toBeNull();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("aria-controls")).toBe(false);
  });

  it("setActiveValue activates an option without selecting it", () => {
    setOpen(true);
    instance?.setActiveValue("cherry");
    expect($("cherry").getAttribute("data-active")).toBe("true");
    instance?.setActiveValue(null);
    expect($("cherry").hasAttribute("data-active")).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("scrolls the active option into view", () => {
    setOpen(true);
    const scroll = vi.fn();
    $("cherry").scrollIntoView = scroll;
    instance?.setActiveValue("cherry");
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
  });
});

describe("createCombobox: pointer", () => {
  it("keeps focus on the input when the list is pressed", () => {
    setOpen(true);
    const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    $("apple").dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("selects an option on click", () => {
    setOpen(true);
    $("cherry").click();
    expect(onSelect).toHaveBeenCalledWith("cherry");
  });

  it("ignores a click on a disabled option or on the list itself", () => {
    setOpen(true);
    $("banana").click();
    $("list").click();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("activates the option under the pointer", () => {
    setOpen(true);
    $("cherry").dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(instance?.getActiveValue()).toBe("cherry");
    $("banana").dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(instance?.getActiveValue()).toBe("cherry");
    $("list").dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
    expect(instance?.getActiveValue()).toBe("cherry");
  });

  it("stops listening to a list that was replaced", () => {
    setOpen(true);
    const old = $("cherry");
    setOpen(false);
    setOpen(true);
    old.click();
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("createCombobox: focus", () => {
  it("closes an open list when the input loses focus", () => {
    setOpen(true);
    input.dispatchEvent(new FocusEvent("blur"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close when focus moves into the list", () => {
    setOpen(true);
    input.dispatchEvent(new FocusEvent("blur", { relatedTarget: $("list") }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("does nothing on blur while closed", () => {
    input.dispatchEvent(new FocusEvent("blur"));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("destroy removes the listeners", () => {
    setOpen(true);
    instance?.destroy();
    key("ArrowDown");
    $("cherry").click();
    expect(onSelect).not.toHaveBeenCalled();
    instance?.destroy();
  });
});

describe("createCombobox: always open (command palette)", () => {
  it("highlights on creation and never asks to open", () => {
    instance?.destroy();
    document.body.replaceChildren();
    input = document.createElement("input");
    document.body.append(input);
    document.body.insertAdjacentHTML("beforeend", LIST);
    instance = createCombobox({
      input,
      getList: () => document.getElementById("list"),
      listId: "list",
      isOpen: () => true,
      autoHighlight: true,
      onSelect,
    });
    expect(instance.getActiveValue()).toBe("apple");
    key("ArrowDown");
    expect(instance.getActiveValue()).toBe("cherry");
    key("Escape");
    key("Tab");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(input.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("filterOptions", () => {
  const options = [
    { value: "a", label: "Apple" },
    { value: "b", label: "Banana" },
    { value: "c", label: "Pineapple" },
  ];

  it("returns everything for an empty query", () => {
    expect(filterOptions(options, "")).toEqual(options);
    expect(filterOptions(options, "   ")).toEqual(options);
  });

  it("matches case-insensitively anywhere in the label, prefixes first", () => {
    expect(filterOptions(options, "APPLE").map((option) => option.value)).toEqual(["a", "c"]);
    expect(filterOptions(options, "an").map((option) => option.value)).toEqual(["b"]);
  });

  it("returns nothing when nothing matches", () => {
    expect(filterOptions(options, "zzz")).toEqual([]);
  });
});
