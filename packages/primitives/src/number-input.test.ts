import { afterEach, describe, expect, it, vi } from "vitest";
import { createNumberInput, type NumberInputOptions } from "./number-input";

// Locale-free stand-ins: the component layer supplies the Intl-backed versions.
const format = (value: number): string => String(value);
const parse = (text: string): number | null => (/^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null);
const isDraft = (text: string): boolean => /^-?\d*\.?\d*$/.test(text);

function setup(overrides: Partial<NumberInputOptions> = {}): {
  input: HTMLInputElement;
  instance: ReturnType<typeof createNumberInput>;
} {
  const input = document.createElement("input");
  document.body.append(input);
  const instance = createNumberInput({
    element: input,
    value: null,
    format,
    parse,
    isDraft,
    ...overrides,
  });
  return { input, instance };
}

function press(element: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
}

function type(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createNumberInput: ARIA wiring", () => {
  it("is a spinbutton showing the formatted value", () => {
    const { input } = setup({ value: 12, min: 0, max: 20 });

    expect(input.getAttribute("role")).toBe("spinbutton");
    expect(input.getAttribute("inputmode")).toBe("decimal");
    expect(input.getAttribute("aria-valuenow")).toBe("12");
    expect(input.getAttribute("aria-valuemin")).toBe("0");
    expect(input.getAttribute("aria-valuemax")).toBe("20");
    expect(input.getAttribute("aria-valuetext")).toBe("12");
    expect(input.value).toBe("12");
  });

  it("leaves aria-valuenow off while empty and when no bounds are set", () => {
    const { input } = setup();

    expect(input.value).toBe("");
    expect(input.hasAttribute("aria-valuenow")).toBe(false);
    expect(input.hasAttribute("aria-valuetext")).toBe(false);
    expect(input.hasAttribute("aria-valuemin")).toBe(false);
    expect(input.hasAttribute("aria-valuemax")).toBe(false);
  });

  it("uses a numeric keypad for whole numbers", () => {
    const { input } = setup({ inputMode: "numeric" });
    expect(input.getAttribute("inputmode")).toBe("numeric");
  });
});

describe("createNumberInput: keyboard (APG spinbutton pattern)", () => {
  it.each([
    ["ArrowUp", 6],
    ["ArrowDown", 4],
    ["PageUp", 15],
    ["PageDown", -5],
  ])("%s moves 5 to %i", (key, expected) => {
    const onChange = vi.fn();
    const { input, instance } = setup({ value: 5, onChange });

    const event = press(input, key);

    expect(instance.getValue()).toBe(expected);
    expect(input.value).toBe(String(expected));
    expect(onChange).toHaveBeenCalledWith(expected);
    expect(event.defaultPrevented).toBe(true);
  });

  it("Home and End jump to the bounds when there are some", () => {
    const { input, instance } = setup({ value: 5, min: 0, max: 10 });

    press(input, "End");
    expect(instance.getValue()).toBe(10);
    press(input, "Home");
    expect(instance.getValue()).toBe(0);
  });

  it("leaves Home and End to the caret when a bound is missing", () => {
    const { input } = setup({ value: 5 });
    expect(press(input, "Home").defaultPrevented).toBe(false);
    expect(press(input, "End").defaultPrevented).toBe(false);
  });

  it("starts from zero when empty and stops at the bounds", () => {
    const { input, instance } = setup({ min: 0, max: 2 });

    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(1);
    press(input, "PageUp");
    expect(instance.getValue()).toBe(2);
    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(2);
  });

  it("keeps a decimal step free of floating point drift", () => {
    const { input, instance } = setup({ value: 0.1, step: 0.1 });

    press(input, "ArrowUp");
    press(input, "ArrowUp");

    expect(instance.getValue()).toBe(0.3);
  });

  it("honours a custom large step", () => {
    const { input, instance } = setup({ value: 0, largeStep: 100 });
    press(input, "PageUp");
    expect(instance.getValue()).toBe(100);
  });

  it("ignores other keys, modifiers, read-only and disabled", () => {
    const onChange = vi.fn();
    const { input, instance } = setup({ value: 5, onChange });

    press(input, "a");
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", ctrlKey: true, cancelable: true }),
    );
    instance.setOptions({ readOnly: true });
    press(input, "ArrowUp");
    instance.setOptions({ readOnly: false, disabled: true });
    press(input, "ArrowUp");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("commits on Enter", () => {
    const { input, instance } = setup({ min: 0, max: 10 });
    type(input, "50");
    press(input, "Enter");

    expect(instance.getValue()).toBe(10);
    expect(input.value).toBe("10");
  });
});

describe("createNumberInput: typing", () => {
  it("rejects characters that cannot be part of a number", () => {
    const onChange = vi.fn();
    const { input } = setup({ value: 12, onChange });

    type(input, "12a");

    expect(input.value).toBe("12");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reports a number while it is being typed, without reformatting under the caret", () => {
    const onChange = vi.fn();
    const { input } = setup({ onChange });

    type(input, "1");
    type(input, "1.");
    type(input, "1.5");

    // "1." is a draft this stand-in parser does not read yet, so it reports nothing.
    expect(onChange.mock.calls).toEqual([[1], [1.5]]);
    expect(input.value).toBe("1.5");
  });

  it("does not report a half-typed minus", () => {
    const onChange = vi.fn();
    const { input } = setup({ onChange });

    type(input, "-");

    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("-");
  });

  it("reports null when the field is emptied", () => {
    const onChange = vi.fn();
    const { input } = setup({ value: 3, onChange });

    type(input, "");

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("clamps and reformats on blur", () => {
    const onChange = vi.fn();
    const { input, instance } = setup({ min: 0, max: 10, onChange });

    type(input, "50");
    input.dispatchEvent(new FocusEvent("blur"));

    expect(instance.getValue()).toBe(10);
    expect(input.value).toBe("10");
    expect(onChange).toHaveBeenLastCalledWith(10);
  });

  it("restores the last good value when blurred on a half-typed draft", () => {
    const { input, instance } = setup({ value: 7 });

    type(input, "-");
    input.dispatchEvent(new FocusEvent("blur"));

    expect(input.value).toBe("7");
    expect(instance.getValue()).toBe(7);
  });

  it("clears on blur when the field is empty", () => {
    const onChange = vi.fn();
    const { input, instance } = setup({ value: 7, onChange });

    type(input, "");
    input.dispatchEvent(new FocusEvent("blur"));

    expect(instance.getValue()).toBeNull();
    expect(input.value).toBe("");
  });

  it("does not call onChange on blur when nothing changed", () => {
    const onChange = vi.fn();
    const { input } = setup({ value: 7, onChange });

    input.dispatchEvent(new FocusEvent("blur"));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores typing while read-only", () => {
    const onChange = vi.fn();
    const { input } = setup({ value: 7, readOnly: true, onChange });

    type(input, "8");

    expect(input.value).toBe("7");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("createNumberInput: controlled updates", () => {
  it("setValue shows the new value without calling onChange", () => {
    const onChange = vi.fn();
    const { input, instance } = setup({ onChange });

    instance.setValue(42);

    expect(input.value).toBe("42");
    expect(input.getAttribute("aria-valuenow")).toBe("42");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("setValue with the value already being typed keeps the draft", () => {
    const { input, instance } = setup();
    type(input, "1.");

    instance.setValue(1);

    expect(input.value).toBe("1.");
  });

  it("keeps the typed text while editing and applies the value once committed", () => {
    const { input, instance } = setup({ value: 5 });
    type(input, "6");

    instance.setValue(5);
    expect(input.value).toBe("6");
    expect(instance.getValue()).toBe(5);

    input.dispatchEvent(new FocusEvent("blur"));
    expect(input.value).toBe("6");
  });

  it("setOptions re-renders with a new formatter", () => {
    const { input, instance } = setup({ value: 5 });

    instance.setOptions({ format: (value) => `${value} kg` });

    expect(input.value).toBe("5 kg");
  });

  it("stepBy moves one step and respects read-only and disabled", () => {
    const onChange = vi.fn();
    const { instance } = setup({ value: 5, step: 2, onChange });

    instance.stepBy(1);
    instance.stepBy(-1);
    instance.stepBy(-1);
    expect(instance.getValue()).toBe(3);
    expect(onChange).toHaveBeenCalledTimes(3);

    instance.setOptions({ readOnly: true });
    instance.stepBy(1);
    instance.setOptions({ readOnly: false, disabled: true });
    instance.stepBy(1);
    expect(instance.getValue()).toBe(3);
  });

  it("stops listening after destroy", () => {
    const { input, instance } = setup({ value: 5 });
    instance.destroy();

    press(input, "ArrowUp");

    expect(instance.getValue()).toBe(5);
  });
});
