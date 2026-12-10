import { afterEach, describe, expect, it, vi } from "vitest";
import { createPinInput, type PinInputInstance, type PinInputOptions } from "./pin-input";

const created: PinInputInstance[] = [];

function mount(length = 4, options: Partial<PinInputOptions> = {}) {
  const element = document.createElement("div");
  for (let index = 0; index < length; index++) element.append(document.createElement("input"));
  document.body.append(element);
  const onChange = vi.fn();
  const onComplete = vi.fn();
  const instance = createPinInput({ element, onChange, onComplete, ...options });
  created.push(instance);
  const inputs = [...element.querySelectorAll("input")];
  return { element, inputs, onChange, onComplete, instance };
}

/** What a browser does when a character is typed into a box: set the value, fire input. */
function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function press(input: HTMLInputElement, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  input.dispatchEvent(event);
  return event;
}

function paste(input: HTMLInputElement, text: string) {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.assign(event, { clipboardData: { getData: () => text } });
  input.dispatchEvent(event);
  return event;
}

const values = (inputs: HTMLInputElement[]) => inputs.map((input) => input.value).join("|");

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("createPinInput: attributes", () => {
  it("one-time-code autocomplete, numeric keyboard, and a name per box", () => {
    const { inputs } = mount(3);
    for (const input of inputs) {
      expect(input.getAttribute("autocomplete")).toBe("one-time-code");
      expect(input.getAttribute("inputmode")).toBe("numeric");
    }
    expect(inputs.map((input) => input.getAttribute("aria-label"))).toEqual([
      "Digit 1 of 3",
      "Digit 2 of 3",
      "Digit 3 of 3",
    ]);
  });

  it("alphanumeric boxes get a text keyboard; an existing name is kept", () => {
    const element = document.createElement("div");
    element.innerHTML = `<input aria-label="First" /><input />`;
    document.body.append(element);
    created.push(createPinInput({ element, type: "alphanumeric", value: "a" }));
    const [first, second] = element.querySelectorAll("input");
    expect(first.getAttribute("aria-label")).toBe("First");
    expect(second.getAttribute("aria-label")).toBe("Character 2 of 2");
    expect(second.getAttribute("inputmode")).toBe("text");
    expect(first.value).toBe("a");
  });
});

describe("createPinInput: typing", () => {
  it("a character fills the box and moves on; the last one completes the code", () => {
    const { inputs, onChange, onComplete } = mount(3);
    inputs[0].focus();
    type(inputs[0], "4");
    expect(document.activeElement).toBe(inputs[1]);
    type(inputs[1], "2");
    type(inputs[2], "7");
    expect(document.activeElement).toBe(inputs[2]);
    expect(onChange).toHaveBeenLastCalledWith("427");
    expect(onComplete).toHaveBeenCalledWith("427");
    expect(inputs.every((input) => input.hasAttribute("data-filled"))).toBe(true);
  });

  it("refuses characters that are not allowed", () => {
    const { inputs, onChange } = mount(3);
    inputs[0].focus();
    type(inputs[0], "x");
    expect(inputs[0].value).toBe("");
    expect(document.activeElement).toBe(inputs[0]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("typing into a filled box replaces its character", () => {
    const { inputs, instance } = mount(3, { value: "123" });
    inputs[1].focus();
    type(inputs[1], "29");
    expect(instance.getValue()).toBe("193");
    expect(document.activeElement).toBe(inputs[2]);
    type(inputs[0], "51");
    expect(instance.getValue()).toBe("593");
  });

  it("an autofilled code in one box spreads over the boxes", () => {
    const { inputs, onComplete } = mount(4);
    inputs[0].focus();
    type(inputs[0], "9876");
    expect(values(inputs)).toBe("9|8|7|6");
    expect(onComplete).toHaveBeenCalledWith("9876");
  });

  it("clearing a box reports the shorter code", () => {
    const { inputs, onChange } = mount(3, { value: "12" });
    type(inputs[1], "");
    expect(onChange).toHaveBeenLastCalledWith("1");
  });
});

describe("createPinInput: keys", () => {
  it("Backspace on an empty box moves back and clears that box", () => {
    const { inputs, instance, onChange } = mount(3, { value: "12" });
    inputs[2].focus();
    expect(press(inputs[2], "Backspace").defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(inputs[1]);
    expect(instance.getValue()).toBe("1");
    expect(onChange).toHaveBeenLastCalledWith("1");
    // On a filled box, the browser clears it (an input event); nothing moves.
    inputs[0].focus();
    expect(press(inputs[0], "Backspace").defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(inputs[0]);
    // On the first empty box there is nowhere to go.
    instance.setValue("");
    expect(press(inputs[0], "Backspace").defaultPrevented).toBe(false);
  });

  it("Delete clears the box; arrows, Home and End move", () => {
    const { inputs, instance } = mount(3, { value: "123" });
    inputs[1].focus();
    press(inputs[1], "Delete");
    expect(instance.getValue()).toBe("13");
    press(inputs[1], "Delete");
    press(inputs[1], "ArrowRight");
    expect(document.activeElement).toBe(inputs[2]);
    press(inputs[2], "ArrowRight");
    expect(document.activeElement).toBe(inputs[2]);
    press(inputs[2], "ArrowLeft");
    expect(document.activeElement).toBe(inputs[1]);
    press(inputs[1], "Home");
    expect(document.activeElement).toBe(inputs[0]);
    press(inputs[0], "End");
    expect(document.activeElement).toBe(inputs[2]);
    expect(press(inputs[2], "a").defaultPrevented).toBe(false);
  });
});

describe("createPinInput: paste", () => {
  it("spreads a pasted code over the boxes, from the first when it is a whole code", () => {
    const { inputs, onComplete } = mount(6);
    inputs[3].focus();
    expect(paste(inputs[3], " 123-456 ").defaultPrevented).toBe(true);
    expect(values(inputs)).toBe("1|2|3|4|5|6");
    expect(onComplete).toHaveBeenCalledWith("123456");
    expect(document.activeElement).toBe(inputs[5]);
  });

  it("a shorter paste fills from the focused box and focuses the next empty one", () => {
    const { inputs, instance } = mount(6);
    inputs[2].focus();
    paste(inputs[2], "78");
    expect(values(inputs)).toBe("||7|8||");
    expect(instance.getValue()).toBe("78");
    expect(document.activeElement).toBe(inputs[4]);
  });

  it("a paste with nothing allowed in it changes nothing", () => {
    const { inputs, onChange } = mount(3);
    paste(inputs[0], "abc");
    expect(values(inputs)).toBe("||");
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("createPinInput: imperative API", () => {
  it("setValue filters and cuts; setDisabled; focus goes to the first empty box", () => {
    const { inputs, instance, onChange } = mount(3);
    instance.setValue("1a23456");
    expect(values(inputs)).toBe("1|2|3");
    expect(onChange).not.toHaveBeenCalled();
    instance.focus();
    expect(document.activeElement).toBe(inputs[2]);
    instance.setValue("5");
    instance.focus();
    expect(document.activeElement).toBe(inputs[1]);
    instance.setDisabled(true);
    expect(inputs.every((input) => input.disabled)).toBe(true);
  });

  it("a hidden input (the submitted code) is not a box", () => {
    const { element, instance } = mount(2);
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.value = "kept";
    element.append(hidden);
    instance.setValue("12");
    expect(hidden.value).toBe("kept");
  });

  it("events from elsewhere in the element are ignored", () => {
    const { element, onChange } = mount(2);
    const other = document.createElement("textarea");
    element.append(other);
    other.dispatchEvent(new Event("input", { bubbles: true }));
    other.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    const event = new Event("paste", { bubbles: true, cancelable: true });
    other.dispatchEvent(event);
    other.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(event.defaultPrevented).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });
});
