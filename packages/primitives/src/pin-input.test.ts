import { afterEach, describe, expect, it, vi } from "vitest";
import { createPinInput, type PinInputOptions } from "./pin-input";

function setup(overrides: Partial<PinInputOptions> & { length?: number } = {}): {
  inputs: HTMLInputElement[];
  group: HTMLElement;
  instance: ReturnType<typeof createPinInput>;
} {
  const { length = 4, ...rest } = overrides;
  const group = document.createElement("div");
  const inputs = Array.from({ length }, () => document.createElement("input"));
  group.append(...inputs);
  document.body.append(group);
  const instance = createPinInput({ element: group, inputs, value: "", ...rest });
  return { inputs, group, instance };
}

function press(element: HTMLElement, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  element.dispatchEvent(event);
  return event;
}

function paste(element: HTMLElement, text: string): Event {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  element.dispatchEvent(event);
  return event;
}

function values(inputs: HTMLInputElement[]): string[] {
  return inputs.map((input) => input.value);
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createPinInput: attributes", () => {
  it("marks the cells for one-time codes and a numeric keypad", () => {
    const { inputs, group } = setup();

    expect(group.getAttribute("role")).toBe("group");
    for (const input of inputs) {
      expect(input.getAttribute("autocomplete")).toBe("one-time-code");
      expect(input.getAttribute("inputmode")).toBe("numeric");
      expect(input.getAttribute("type")).toBe("text");
      expect(input.getAttribute("pattern")).toBe("[0-9]*");
    }
  });

  it("uses a text keypad for alphanumeric codes and hides masked ones", () => {
    const { inputs } = setup({ type: "alphanumeric", mask: true });

    expect(inputs[0]?.getAttribute("inputmode")).toBe("text");
    expect(inputs[0]?.hasAttribute("pattern")).toBe(false);
    expect(inputs[0]?.getAttribute("type")).toBe("password");
  });

  it("fills the cells from the initial value", () => {
    const { inputs, instance } = setup({ value: "12" });

    expect(values(inputs)).toEqual(["1", "2", "", ""]);
    expect(instance.getValue()).toBe("12");
  });
});

describe("createPinInput: typing", () => {
  it("writes the key into the cell and moves to the next one", () => {
    const onChange = vi.fn();
    const { inputs } = setup({ onChange });

    const event = press(inputs[0] as HTMLInputElement, "1");

    expect(event.defaultPrevented).toBe(true);
    expect(values(inputs)).toEqual(["1", "", "", ""]);
    expect(document.activeElement).toBe(inputs[1]);
    expect(onChange).toHaveBeenCalledWith("1");
  });

  it("replaces a filled cell", () => {
    const { inputs, instance } = setup({ value: "1234" });

    press(inputs[1] as HTMLInputElement, "9");

    expect(instance.getValue()).toBe("1934");
  });

  it("rejects keys that do not fit the code type", () => {
    const onChange = vi.fn();
    const { inputs } = setup({ onChange });

    expect(press(inputs[0] as HTMLInputElement, "a").defaultPrevented).toBe(true);

    expect(onChange).not.toHaveBeenCalled();
    expect(values(inputs)).toEqual(["", "", "", ""]);
  });

  it("accepts letters for alphanumeric codes", () => {
    const { inputs, instance } = setup({ type: "alphanumeric" });

    press(inputs[0] as HTMLInputElement, "a");
    press(inputs[1] as HTMLInputElement, "7");

    expect(instance.getValue()).toBe("a7");
  });

  it("lets shortcuts and navigation keys through", () => {
    const { inputs } = setup();
    const first = inputs[0] as HTMLInputElement;

    expect(press(first, "v", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(press(first, "Tab").defaultPrevented).toBe(false);
  });

  it("calls onComplete once the last cell is filled", () => {
    const onComplete = vi.fn();
    const { inputs } = setup({ length: 2, onComplete });

    press(inputs[0] as HTMLInputElement, "4");
    expect(onComplete).not.toHaveBeenCalled();
    press(inputs[1] as HTMLInputElement, "2");

    expect(onComplete).toHaveBeenCalledWith("42");
    expect(document.activeElement).toBe(inputs[1]);
  });

  it("still completes when onChange resets the cells, as a refusing parent does", () => {
    const onComplete = vi.fn();
    const { inputs, instance } = setup({
      length: 2,
      onChange: () => instance.clear(),
      onComplete,
    });

    press(inputs[0] as HTMLInputElement, "4");
    press(inputs[1] as HTMLInputElement, "2");

    expect(onComplete).not.toHaveBeenCalledWith("42");
    paste(inputs[0] as HTMLInputElement, "42");
    expect(onComplete).toHaveBeenCalledWith("42");
  });

  it("takes text that arrives through the input event, as autofill does", () => {
    const onChange = vi.fn();
    const { inputs, instance } = setup({ onChange });
    const first = inputs[0] as HTMLInputElement;

    first.value = "1234";
    first.dispatchEvent(new Event("input", { bubbles: true }));

    expect(instance.getValue()).toBe("1234");
    expect(onChange).toHaveBeenCalledWith("1234");
  });

  it("clears a cell that was emptied through the input event", () => {
    const { inputs, instance } = setup({ value: "12" });
    const second = inputs[1] as HTMLInputElement;

    second.value = "";
    second.dispatchEvent(new Event("input", { bubbles: true }));

    expect(instance.getValue()).toBe("1");
  });

  it("drops characters that do not fit from autofilled text", () => {
    const { inputs, instance } = setup();
    const first = inputs[0] as HTMLInputElement;

    first.value = "1-2 3";
    first.dispatchEvent(new Event("input", { bubbles: true }));

    expect(instance.getValue()).toBe("123");
  });
});

describe("createPinInput: Backspace, Delete and arrows", () => {
  it("Backspace clears the cell, then steps back and clears the previous one", () => {
    const { inputs, instance } = setup({ value: "123" });

    press(inputs[2] as HTMLInputElement, "Backspace");
    expect(instance.getValue()).toBe("12");
    expect(document.activeElement).not.toBe(inputs[1]);

    press(inputs[2] as HTMLInputElement, "Backspace");
    expect(instance.getValue()).toBe("1");
    expect(document.activeElement).toBe(inputs[1]);
  });

  it("Backspace in the first empty cell does nothing", () => {
    const onChange = vi.fn();
    const { inputs } = setup({ onChange });

    const event = press(inputs[0] as HTMLInputElement, "Backspace");

    expect(event.defaultPrevented).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Delete clears the cell and stays", () => {
    const { inputs, instance } = setup({ value: "12" });

    press(inputs[0] as HTMLInputElement, "Delete");

    expect(instance.getValue()).toBe("2");
  });

  it("arrows, Home and End move focus", () => {
    const { inputs } = setup();

    press(inputs[1] as HTMLInputElement, "ArrowRight");
    expect(document.activeElement).toBe(inputs[2]);
    press(inputs[2] as HTMLInputElement, "ArrowLeft");
    expect(document.activeElement).toBe(inputs[1]);
    press(inputs[1] as HTMLInputElement, "End");
    expect(document.activeElement).toBe(inputs[3]);
    press(inputs[3] as HTMLInputElement, "Home");
    expect(document.activeElement).toBe(inputs[0]);
  });

  it("stops at the first and last cell", () => {
    const { inputs } = setup();

    inputs[0]?.focus();
    press(inputs[0] as HTMLInputElement, "ArrowLeft");
    expect(document.activeElement).toBe(inputs[0]);
    inputs[3]?.focus();
    press(inputs[3] as HTMLInputElement, "ArrowRight");
    expect(document.activeElement).toBe(inputs[3]);
  });
});

describe("createPinInput: paste", () => {
  it("spreads a pasted code over the cells and completes", () => {
    const onComplete = vi.fn();
    const { inputs, instance } = setup({ onComplete });

    const event = paste(inputs[2] as HTMLInputElement, "1234");

    expect(event.defaultPrevented).toBe(true);
    expect(values(inputs)).toEqual(["1", "2", "3", "4"]);
    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(instance.getValue()).toBe("1234");
  });

  it("starts at the focused cell for a short paste", () => {
    const { inputs, instance } = setup();

    paste(inputs[1] as HTMLInputElement, "78");

    expect(instance.getValue()).toBe("78");
    expect(values(inputs)).toEqual(["", "7", "8", ""]);
    expect(document.activeElement).toBe(inputs[3]);
  });

  it("strips characters that do not fit and ignores a paste with none left", () => {
    const onChange = vi.fn();
    const { inputs } = setup({ onChange });

    paste(inputs[0] as HTMLInputElement, "12 - 34");
    expect(values(inputs)).toEqual(["1", "2", "3", "4"]);
    onChange.mockClear();
    paste(inputs[0] as HTMLInputElement, "abc");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("truncates a paste longer than the code", () => {
    const { instance, inputs } = setup();
    paste(inputs[0] as HTMLInputElement, "123456");
    expect(instance.getValue()).toBe("1234");
  });
});

describe("createPinInput: focus and controlled updates", () => {
  it("selects the cell content on focus so typing replaces it", () => {
    const { inputs } = setup({ value: "1" });
    const select = vi.spyOn(inputs[0] as HTMLInputElement, "select");

    inputs[0]?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));

    expect(select).toHaveBeenCalled();
  });

  it("setValue re-renders without calling onChange", () => {
    const onChange = vi.fn();
    const { inputs, instance } = setup({ onChange });

    instance.setValue("98");

    expect(values(inputs)).toEqual(["9", "8", "", ""]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("setValue with the code already shown leaves gaps between cells alone", () => {
    const { inputs, instance } = setup({ value: "1" });
    press(inputs[2] as HTMLInputElement, "3");

    instance.setValue("13");

    expect(values(inputs)).toEqual(["1", "", "3", ""]);
  });

  it("setOptions changes the type and mask", () => {
    const { inputs, instance } = setup();

    instance.setOptions({ type: "alphanumeric", mask: true });

    expect(inputs[0]?.getAttribute("type")).toBe("password");
    expect(inputs[0]?.getAttribute("inputmode")).toBe("text");
  });

  it("ignores events that do not come from a cell", () => {
    const onChange = vi.fn();
    const { group } = setup({ onChange });

    press(group, "1");
    group.dispatchEvent(new Event("input", { bubbles: true }));
    paste(group, "1234");
    group.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("treats a paste without clipboard data as empty", () => {
    const onChange = vi.fn();
    const { inputs } = setup({ onChange });

    inputs[0]?.dispatchEvent(new Event("paste", { bubbles: true, cancelable: true }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("setOptions changes one setting at a time", () => {
    const { inputs, instance } = setup();

    instance.setOptions({ mask: true });
    expect(inputs[0]?.getAttribute("type")).toBe("password");
    instance.setOptions({ type: "alphanumeric" });
    expect(inputs[0]?.getAttribute("type")).toBe("password");
    expect(inputs[0]?.hasAttribute("pattern")).toBe(false);
  });

  it("focus() moves to a cell and clear() empties them", () => {
    const { inputs, instance } = setup({ value: "12" });

    instance.focus(2);
    expect(document.activeElement).toBe(inputs[2]);
    instance.focus();
    expect(document.activeElement).toBe(inputs[0]);
    instance.clear();

    expect(instance.getValue()).toBe("");
  });

  it("stops listening after destroy", () => {
    const { inputs, instance } = setup();
    instance.destroy();

    press(inputs[0] as HTMLInputElement, "1");

    expect(instance.getValue()).toBe("");
  });
});
