import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createNumberInput,
  type NumberInputInstance,
  type NumberInputOptions,
} from "./number-input";

const created: NumberInputInstance[] = [];

function mount(options: Partial<NumberInputOptions> = {}) {
  const input = document.createElement("input");
  const increment = document.createElement("button");
  const decrement = document.createElement("button");
  document.body.append(input, increment, decrement);
  const onChange = vi.fn();
  const instance = createNumberInput({ input, increment, decrement, onChange, ...options });
  created.push(instance);
  return { input, increment, decrement, onChange, instance };
}

function press(input: HTMLElement, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  input.dispatchEvent(event);
  return event;
}

function typeAndBlur(input: HTMLInputElement, text: string) {
  input.focus();
  input.value = text;
  input.blur();
}

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("createNumberInput: ARIA", () => {
  it("is a spinbutton with its value, bounds and formatted text", () => {
    const { input, increment, decrement } = mount({
      value: 1500,
      min: 0,
      max: 2000,
      locale: "en-US",
    });
    expect(input.getAttribute("role")).toBe("spinbutton");
    expect(input.getAttribute("inputmode")).toBe("decimal");
    expect(input.getAttribute("autocomplete")).toBe("off");
    expect(input.getAttribute("aria-valuenow")).toBe("1500");
    expect(input.getAttribute("aria-valuetext")).toBe("1,500");
    expect(input.getAttribute("aria-valuemin")).toBe("0");
    expect(input.getAttribute("aria-valuemax")).toBe("2000");
    expect(input.value).toBe("1,500");
    expect(increment.getAttribute("aria-label")).toBe("Increase");
    expect(decrement.getAttribute("aria-label")).toBe("Decrease");
    expect(increment.getAttribute("tabindex")).toBe("-1");
    expect(increment.getAttribute("aria-controls")).toBe(input.id);
  });

  it("an empty field has no value", () => {
    const { input } = mount();
    expect(input.value).toBe("");
    expect(input.hasAttribute("aria-valuenow")).toBe(false);
    expect(input.hasAttribute("aria-valuemin")).toBe(false);
  });
});

describe("createNumberInput: keys and buttons", () => {
  it("ArrowUp / ArrowDown step, PageUp / PageDown ten steps, Home / End the bounds", () => {
    const { input, instance, onChange } = mount({ value: 5, min: 0, max: 50, locale: "en-US" });
    const check = (key: string, expected: number) => {
      expect(press(input, key).defaultPrevented).toBe(true);
      expect(instance.getValue()).toBe(expected);
    };
    check("ArrowUp", 6);
    check("ArrowDown", 5);
    check("PageUp", 15);
    check("PageDown", 5);
    check("End", 50);
    check("ArrowUp", 50);
    check("Home", 0);
    check("ArrowDown", 0);
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(input.value).toBe("0");
    expect(press(input, "a").defaultPrevented).toBe(false);
  });

  it("steps keep the step's decimals, and from empty land on min or 0", () => {
    const { input, instance } = mount({ step: 0.1, locale: "en-US" });
    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(0);
    press(input, "ArrowUp");
    press(input, "ArrowUp");
    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(0.3);
    expect(input.value).toBe("0.3");
    const bounded = mount({ min: 10, max: 20 });
    press(bounded.input, "ArrowUp");
    expect(bounded.instance.getValue()).toBe(10);
    bounded.instance.setValue(null);
    press(bounded.input, "ArrowDown");
    expect(bounded.instance.getValue()).toBe(20);
  });

  it("the buttons step too, and say when they are at a bound", () => {
    const { increment, decrement, instance } = mount({ value: 1, min: 0, max: 2 });
    increment.click();
    expect(instance.getValue()).toBe(2);
    expect(increment.getAttribute("aria-disabled")).toBe("true");
    decrement.click();
    decrement.click();
    expect(instance.getValue()).toBe(0);
    expect(decrement.getAttribute("aria-disabled")).toBe("true");
    expect(increment.hasAttribute("aria-disabled")).toBe(false);
  });

  it("Home and End without bounds, and read-only or disabled fields, do nothing", () => {
    const { input, instance } = mount({ value: 3 });
    expect(press(input, "Home").defaultPrevented).toBe(false);
    expect(press(input, "End").defaultPrevented).toBe(false);
    instance.setOptions({ readOnly: true, min: 0 });
    press(input, "ArrowUp");
    press(input, "Home");
    expect(instance.getValue()).toBe(3);
    expect(input.readOnly).toBe(true);
    instance.setOptions({ readOnly: false, disabled: true });
    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(3);
    expect(input.disabled).toBe(true);
  });
});

describe("createNumberInput: parsing in the locale", () => {
  it("1.500 is fifteen hundred in id-ID, and 1,5 one and a half", () => {
    const { input, instance, onChange } = mount({ locale: "id-ID" });
    typeAndBlur(input, "1.500");
    expect(instance.getValue()).toBe(1500);
    expect(onChange).toHaveBeenLastCalledWith(1500);
    expect(input.value).toBe("1.500");
    typeAndBlur(input, "1,5");
    expect(instance.getValue()).toBe(1.5);
    expect(input.value).toBe("1,5");
    expect(input.getAttribute("aria-valuetext")).toBe("1,5");
  });

  it("in en-US, 1.500 is one and a half", () => {
    const { input, instance } = mount({ locale: "en-US" });
    typeAndBlur(input, "1.500");
    expect(instance.getValue()).toBe(1.5);
  });

  it("clamps what is typed; puts back what is not a number; empty is null", () => {
    const { input, instance, onChange } = mount({ value: 5, min: 0, max: 10, locale: "en-US" });
    typeAndBlur(input, "99");
    expect(instance.getValue()).toBe(10);
    expect(input.value).toBe("10");
    typeAndBlur(input, "twelve");
    expect(instance.getValue()).toBe(10);
    expect(input.value).toBe("10");
    typeAndBlur(input, "  ");
    expect(instance.getValue()).toBeNull();
    expect(onChange).toHaveBeenLastCalledWith(null);
    input.value = "7";
    press(input, "Enter");
    expect(instance.getValue()).toBe(7);
    input.value = "8";
    instance.commit();
    expect(instance.getValue()).toBe(8);
  });

  it("a step first reads what was typed", () => {
    const { input, instance } = mount({ value: 1, locale: "en-US" });
    input.value = "41";
    press(input, "ArrowUp");
    expect(instance.getValue()).toBe(42);
  });

  it("formats with options, and reads the currency and percent back", () => {
    const money = mount({
      value: 1234.5,
      locale: "de-DE",
      formatOptions: { style: "currency", currency: "EUR" },
    });
    expect(money.input.value.replace(/\s/g, " ")).toBe("1.234,50 €");
    typeAndBlur(money.input, "1.300,25 €");
    expect(money.instance.getValue()).toBe(1300.25);
    const share = mount({ value: 0.25, locale: "en-US", formatOptions: { style: "percent" } });
    expect(share.input.value).toBe("25%");
    typeAndBlur(share.input, "40%");
    expect(share.instance.getValue()).toBe(0.4);
  });
});

describe("createNumberInput: syncing", () => {
  it("setValue rewrites the text, except while the user edits the same value", () => {
    const { input, instance, onChange } = mount({ value: 1, locale: "en-US" });
    instance.setValue(2);
    expect(input.value).toBe("2");
    input.focus();
    input.value = "2.";
    instance.setValue(2);
    expect(input.value).toBe("2.");
    instance.setValue(3);
    expect(input.value).toBe("3");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("setOptions changes bounds, locale and format", () => {
    const { input, instance } = mount({ value: 1500, min: 0, locale: "en-US" });
    instance.setOptions({ locale: "de-DE", min: undefined, max: 3000, step: 5, largeStep: 2 });
    expect(input.value).toBe("1.500");
    expect(input.hasAttribute("aria-valuemin")).toBe(false);
    expect(input.getAttribute("aria-valuemax")).toBe("3000");
    press(input, "PageUp");
    expect(instance.getValue()).toBe(1510);
    instance.setOptions({ formatOptions: { minimumFractionDigits: 2 } });
    expect(input.value).toBe("1.510,00");
  });
});
