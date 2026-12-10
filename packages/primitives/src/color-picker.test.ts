import { afterEach, describe, expect, it, vi } from "vitest";
import {
  colorAreaText,
  createColorArea,
  hexToHsv,
  hsvToHex,
  hsvToRgb,
  parseHex,
  rgbToHsv,
  toHex,
  type ColorAreaInstance,
  type ColorAreaOptions,
} from "./color-picker";

const created: ColorAreaInstance[] = [];

function mount(options: Partial<ColorAreaOptions> = {}) {
  document.body.innerHTML = `<div></div>`;
  const element = document.querySelector("div")!;
  element.getBoundingClientRect = () =>
    ({ left: 100, top: 50, width: 200, height: 100, right: 300, bottom: 150 }) as DOMRect;
  const onChange = vi.fn();
  const instance = createColorArea({ element, onChange, ...options });
  created.push(instance);
  element.focus();
  return { element, onChange, instance };
}

const press = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  document.activeElement!.dispatchEvent(event);
  return event;
};

function pointer(element: HTMLElement, type: string, x: number, y: number, button = 0) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    button,
  });
  Object.defineProperty(event, "pointerId", { value: 1 });
  element.dispatchEvent(event);
  return event;
}

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("colour conversions", () => {
  it("hex in both lengths, with or without #; anything else is null", () => {
    expect(parseHex("#3366cc")).toEqual({ r: 51, g: 102, b: 204 });
    expect(parseHex("36C")).toEqual({ r: 51, g: 102, b: 204 });
    expect(parseHex("#12345")).toBeNull();
    expect(parseHex("red")).toBeNull();
    expect(toHex({ r: 51, g: 102, b: 204 })).toBe("#3366cc");
    expect(toHex({ r: 300, g: -4, b: 0.4 })).toBe("#ff0000");
  });

  it("RGB <-> HSV round trips", () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsv({ r: 0, g: 255, b: 0 }).h).toBe(120);
    expect(rgbToHsv({ r: 0, g: 0, b: 255 }).h).toBe(240);
    expect(rgbToHsv({ r: 255, g: 0, b: 255 }).h).toBe(300);
    expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 });
    for (const hex of ["#3366cc", "#ff8800", "#000000", "#ffffff", "#7f7f7f", "#10e0a0"]) {
      expect(hsvToHex(hexToHsv(hex)!)).toBe(hex);
    }
    expect(hexToHsv("nope")).toBeNull();
    expect(hsvToRgb({ h: 0, s: 0, v: 100 })).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe("createColorArea", () => {
  it("is a 2D slider: valuenow is the saturation, valuetext says both", () => {
    const { element } = mount({ value: { s: 40, v: 80 } });
    expect(element.getAttribute("role")).toBe("slider");
    expect(element.getAttribute("aria-roledescription")).toBe("2D slider");
    expect(element.getAttribute("aria-label")).toBe("Saturation and brightness");
    expect(element.getAttribute("aria-valuenow")).toBe("40");
    expect(element.getAttribute("aria-valuetext")).toBe("Saturation 40%, Brightness 80%");
    expect(element.getAttribute("tabindex")).toBe("0");
    expect(colorAreaText({ s: 12.4, v: 99.6 })).toBe("Saturation 12%, Brightness 100%");
  });

  it("arrows move one (Shift: ten), Page keys the brightness, Home / End the saturation", () => {
    const { instance, onChange } = mount({ value: { s: 50, v: 50 } });
    const check = (key: string, value: { s: number; v: number }, init = {}) => {
      expect(press(key, init).defaultPrevented).toBe(true);
      expect(instance.getValue()).toEqual(value);
    };
    check("ArrowRight", { s: 51, v: 50 });
    check("ArrowLeft", { s: 41, v: 50 }, { shiftKey: true });
    check("ArrowUp", { s: 41, v: 51 });
    check("ArrowDown", { s: 41, v: 41 }, { shiftKey: true });
    check("PageUp", { s: 41, v: 51 });
    check("PageDown", { s: 41, v: 41 });
    check("Home", { s: 0, v: 41 });
    check("End", { s: 100, v: 41 });
    // Clamped: no change, no call.
    const calls = onChange.mock.calls.length;
    press("ArrowRight");
    expect(onChange).toHaveBeenCalledTimes(calls);
    expect(press("a").defaultPrevented).toBe(false);
  });

  it("a press picks the point, a drag follows, release ends it", () => {
    const { element, instance } = mount();
    element.setPointerCapture = vi.fn();
    element.releasePointerCapture = vi.fn();
    pointer(element, "pointerdown", 150, 75);
    expect(instance.getValue()).toEqual({ s: 25, v: 75 });
    pointer(element, "pointermove", 300, 150);
    expect(instance.getValue()).toEqual({ s: 100, v: 0 });
    pointer(element, "pointerup", 300, 150);
    expect(element.releasePointerCapture).toHaveBeenCalledWith(1);
    pointer(element, "pointermove", 100, 50);
    expect(instance.getValue()).toEqual({ s: 100, v: 0 });
    pointer(element, "pointerup", 0, 0);
    // Another button, or a zero-size box, do nothing.
    pointer(element, "pointerdown", 150, 75, 2);
    element.getBoundingClientRect = () => ({ width: 0, height: 0 }) as DOMRect;
    pointer(element, "pointerdown", 150, 75);
    expect(instance.getValue()).toEqual({ s: 100, v: 0 });
  });

  it("setValue clamps without calling back; disabled ignores everything", () => {
    const { element, instance, onChange } = mount({ label: "Shade" });
    expect(element.getAttribute("aria-label")).toBe("Shade");
    instance.setValue({ s: 120, v: -5 });
    expect(instance.getValue()).toEqual({ s: 100, v: 0 });
    instance.setDisabled(true);
    expect(element.getAttribute("aria-disabled")).toBe("true");
    expect(element.getAttribute("tabindex")).toBe("-1");
    press("ArrowLeft");
    pointer(element, "pointerdown", 150, 75);
    expect(onChange).not.toHaveBeenCalled();
    instance.setDisabled(false);
    expect(element.hasAttribute("aria-disabled")).toBe(false);
  });
});
