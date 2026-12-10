import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createCombobox,
  matchesQuery,
  type ComboboxInstance,
  type ComboboxOptions,
} from "./combobox";

const created: ComboboxInstance[] = [];
const FRUITS = ["Apple", "Apricot", "Banana", "Cherry"];

/** Renders the input, a trigger and the options matching `filter`, like a framework would. */
function mount(options: Partial<ComboboxOptions> = {}, items = FRUITS) {
  document.body.innerHTML = `
    <input aria-label="Fruit" />
    <button type="button" aria-label="Show">v</button>
    <ul></ul>
    <button type="button">After</button>`;
  const input = document.querySelector("input")!;
  const trigger = document.querySelector<HTMLElement>('button[aria-label="Show"]')!;
  const listbox = document.querySelector("ul")!;
  const render = (query = "") => {
    listbox.innerHTML = items
      .map(
        (item) =>
          `<li role="option" data-value="${item.toLowerCase()}"${
            matchesQuery(item, query) ? "" : " hidden"
          }${item === "Cherry" && options.multiple ? ' aria-disabled="true"' : ""}>${item}</li>`,
      )
      .join("");
  };
  render();
  const calls = {
    onInputChange: vi.fn((text: string) => {
      render(text);
      instance.refresh();
    }),
    onSelect: vi.fn(),
    onCommit: vi.fn(),
    // A framework shows the listbox and re-reads the options after rendering; here the
    // callbacks that change what is shown do it at once.
    onOpenChange: vi.fn((open: boolean) => {
      listbox.hidden = !open;
      instance.refresh();
    }),
    onBackspaceEmpty: vi.fn(),
    onActiveChange: vi.fn(),
  };
  listbox.hidden = !options.inline;
  const instance = createCombobox({ input, listbox, trigger, ...calls, ...options });
  instance.refresh();
  created.push(instance);
  input.focus();
  return { input, listbox, trigger, instance, ...calls };
}

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  document.activeElement!.dispatchEvent(event);
  return event;
}

function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

const activeText = (input: HTMLInputElement) => {
  const id = input.getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : null;
};

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("createCombobox: the ARIA combobox pattern", () => {
  it("the input is a collapsed combobox with list autocomplete, controlling the listbox", () => {
    const { input, listbox, trigger } = mount();
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-autocomplete")).toBe("list");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(listbox.getAttribute("role")).toBe("listbox");
    // Focus stays in the input: the listbox is not a tab stop, the trigger neither.
    expect(listbox.hasAttribute("tabindex")).toBe(false);
    expect(trigger.getAttribute("tabindex")).toBe("-1");
    expect(trigger.getAttribute("aria-controls")).toBe(listbox.id);
  });

  it("Down Arrow opens on the first option, then moves; Up Arrow moves back; focus stays", () => {
    const { input, onOpenChange, onActiveChange } = mount();
    expect(press("ArrowDown").defaultPrevented).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(activeText(input)).toBe("Apple");
    press("ArrowDown");
    expect(activeText(input)).toBe("Apricot");
    expect(onActiveChange).toHaveBeenLastCalledWith("apricot");
    expect(document.activeElement).toBe(input);
    press("ArrowUp");
    expect(activeText(input)).toBe("Apple");
    press("ArrowUp");
    // No wrapping.
    expect(activeText(input)).toBe("Apple");
    const active = document.getElementById(input.getAttribute("aria-activedescendant")!)!;
    expect(active.hasAttribute("data-active")).toBe(true);
  });

  it("Up Arrow opens on the last option; Alt+Down Arrow opens without an active option", () => {
    const { input } = mount();
    press("ArrowUp");
    expect(activeText(input)).toBe("Cherry");
    press("Escape");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    press("ArrowDown", { altKey: true });
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    press("ArrowDown", { altKey: true });
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    press("ArrowDown");
    expect(activeText(input)).toBe("Apple");
  });

  it("typing opens and filters; nothing is active until an arrow; Enter picks and closes", () => {
    const { input, onInputChange, onSelect, onOpenChange } = mount();
    type(input, "ap");
    expect(onInputChange).toHaveBeenLastCalledWith("ap");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    press("ArrowDown");
    press("ArrowDown");
    expect(activeText(input)).toBe("Apricot");
    // Hidden (filtered out) options are skipped.
    press("ArrowDown");
    expect(activeText(input)).toBe("Apricot");
    expect(press("Enter").defaultPrevented).toBe(true);
    expect(onSelect).toHaveBeenLastCalledWith("apricot");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    // Enter with the listbox closed and nothing to commit is left to the form.
    expect(press("Enter").defaultPrevented).toBe(false);
  });

  it("the selected option is where the list opens, and it carries aria-selected", () => {
    const { input, listbox, instance } = mount({ value: "banana" });
    press("ArrowDown");
    expect(activeText(input)).toBe("Banana");
    expect(listbox.querySelector('[data-value="banana"]')!.getAttribute("aria-selected")).toBe(
      "true",
    );
    instance.setValue("cherry");
    press("Escape");
    input.click();
    expect(activeText(input)).toBe("Cherry");
    instance.setValue("nothing");
    instance.setOpen(false);
    instance.setOpen(true);
    instance.refresh();
    // The selected value is not an option: the first one.
    expect(activeText(input)).toBe("Apple");
  });

  it("Escape closes the listbox, then clears the input", () => {
    const { input, onInputChange } = mount();
    type(input, "ch");
    expect(press("Escape").defaultPrevented).toBe(true);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.value).toBe("ch");
    expect(press("Escape").defaultPrevented).toBe(true);
    expect(input.value).toBe("");
    expect(onInputChange).toHaveBeenLastCalledWith("");
    // Nothing left to do: a surrounding dialog may close.
    expect(press("Escape").defaultPrevented).toBe(false);
  });

  it("a click on an option picks it without taking focus; the trigger toggles", () => {
    const { input, listbox, trigger, onSelect } = mount();
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    trigger.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    trigger.click();
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const option = listbox.querySelector<HTMLElement>('[data-value="banana"]')!;
    const press = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    option.dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
    option.click();
    expect(onSelect).toHaveBeenLastCalledWith("banana");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(input);
    trigger.click();
    trigger.click();
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("Tab and leaving the input close without picking", () => {
    const { input, onSelect } = mount();
    press("ArrowDown");
    press("Tab");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    press("ArrowDown");
    input.dispatchEvent(new FocusEvent("blur", { relatedTarget: document.body }));
    expect(input.getAttribute("aria-expanded")).toBe("false");
    press("ArrowDown");
    // Focus moving to the trigger keeps it open.
    input.dispatchEvent(
      new FocusEvent("blur", { relatedTarget: document.querySelector("button") }),
    );
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("allowCustomValue: Enter with no active option commits the text", () => {
    const { input, onCommit, onSelect } = mount({ allowCustomValue: true });
    type(input, "Durian");
    expect(press("Enter").defaultPrevented).toBe(true);
    expect(onCommit).toHaveBeenCalledWith("Durian");
    expect(onSelect).not.toHaveBeenCalled();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    type(input, "  ");
    expect(press("Enter").defaultPrevented).toBe(false);
  });

  it("autoHighlight: the first match is active as you type", () => {
    const { input } = mount({ autoHighlight: true });
    type(input, "b");
    expect(activeText(input)).toBe("Banana");
    type(input, "ch");
    expect(activeText(input)).toBe("Cherry");
  });

  it("multiple: picks toggle and keep it open; Backspace in an empty input", () => {
    const { input, listbox, onSelect, onBackspaceEmpty } = mount({ multiple: true });
    expect(listbox.getAttribute("aria-multiselectable")).toBe("true");
    press("ArrowDown");
    press("Enter");
    expect(onSelect).toHaveBeenLastCalledWith("apple");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    // The caller renders aria-selected.
    expect(listbox.querySelector('[data-value="apple"]')!.hasAttribute("aria-selected")).toBe(
      false,
    );
    // Disabled options are skipped.
    press("End");
    press("ArrowDown");
    press("ArrowDown");
    press("ArrowDown");
    expect(activeText(input)).toBe("Banana");
    expect(press("Backspace").defaultPrevented).toBe(true);
    expect(onBackspaceEmpty).toHaveBeenCalledTimes(1);
    type(input, "x");
    expect(press("Backspace").defaultPrevented).toBe(false);
  });

  it("inline: always expanded, Escape only clears", () => {
    const { input, onOpenChange, instance } = mount({ inline: true, autoHighlight: true });
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(activeText(input)).toBe("Apple");
    press("ArrowDown");
    press("Enter");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    type(input, "che");
    expect(activeText(input)).toBe("Cherry");
    expect(press("Escape").defaultPrevented).toBe(true);
    expect(input.value).toBe("");
    expect(activeText(input)).toBe("Apple");
    expect(press("Escape").defaultPrevented).toBe(false);
    press("Tab");
    instance.setOpen(false);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("disabled: keys, typing and clicks do nothing", () => {
    const { input, instance, onOpenChange, trigger } = mount();
    press("ArrowDown");
    instance.setDisabled(true);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    press("ArrowDown");
    type(input, "a");
    input.click();
    trigger.click();
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    instance.setDisabled(false);
    press("ArrowDown");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(instance.isOpen()).toBe(true);
    expect(instance.getActiveValue()).toBe("apple");
    const composing = new KeyboardEvent("keydown", { key: "ArrowDown", isComposing: true });
    input.dispatchEvent(composing);
    expect(instance.getActiveValue()).toBe("apple");
    press("x");
  });

  it("without a trigger, and with an id already on the listbox", () => {
    document.body.innerHTML = `<input /><ul id="mine"><li role="option">One</li></ul>`;
    const input = document.querySelector("input")!;
    const listbox = document.querySelector("ul")!;
    const instance = createCombobox({ input, listbox });
    created.push(instance);
    expect(input.getAttribute("aria-controls")).toBe("mine");
    input.focus();
    press("ArrowDown");
    instance.refresh();
    press("ArrowDown");
    press("Enter");
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("matchesQuery", () => {
  it("every word, any order, ignoring case and accents; keywords count", () => {
    expect(matchesQuery("Crème brûlée", "creme")).toBe(true);
    expect(matchesQuery("New York", "york new")).toBe(true);
    expect(matchesQuery("New York", "new jersey")).toBe(false);
    expect(matchesQuery("Settings", "pref", ["preferences"])).toBe(true);
    expect(matchesQuery("Anything", "  ")).toBe(true);
  });
});
