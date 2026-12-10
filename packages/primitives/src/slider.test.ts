import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clamp,
  createSlider,
  percentOf,
  snapToStep,
  valueAtRatio,
  type SliderInstance,
  type SliderOptions,
} from "./slider";

const created: SliderInstance[] = [];

function mount(thumbCount: number, options: Partial<SliderOptions> = {}) {
  const element = document.createElement("div");
  for (let index = 0; index < thumbCount; index++) {
    const thumb = document.createElement("span");
    thumb.setAttribute("role", "slider");
    element.append(thumb);
  }
  document.body.append(element);
  const onChange = vi.fn();
  const onCommit = vi.fn();
  const instance = createSlider({ element, onChange, onCommit, ...options });
  created.push(instance);
  const thumbs = [...element.querySelectorAll<HTMLElement>("[role=slider]")];
  return { element, thumbs, onChange, onCommit, instance };
}

function press(target: Element, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

/** jsdom has no PointerEvent: a MouseEvent with the pointer fields. */
function pointer(target: Element, type: string, clientX: number, clientY = 0) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY });
  Object.assign(event, { pointerId: 1 });
  target.dispatchEvent(event);
  return event;
}

function fakeTrack(element: HTMLElement, rect: { left: number; width: number; top?: number }) {
  const top = rect.top ?? 0;
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    left: rect.left,
    width: rect.width,
    right: rect.left + rect.width,
    top,
    bottom: top + 100,
    height: 100,
    x: rect.left,
    y: top,
    toJSON: () => ({}),
  });
}

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("slider math", () => {
  it("clamps, snaps to the step from min, and converts to percent and back", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(snapToStep(7, 0, 100, 5)).toBe(5);
    expect(snapToStep(8, 0, 100, 5)).toBe(10);
    expect(snapToStep(8, 3, 100, 5)).toBe(8);
    expect(snapToStep(0.30000000000000004, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(0.7, 0, 1, 1e-7)).toBe(0.7);
    expect(snapToStep(150, 0, 100, 1)).toBe(100);
    expect(percentOf(25, 0, 200)).toBe(12.5);
    expect(percentOf(5, 5, 5)).toBe(0);
    expect(valueAtRatio(0.333, 0, 100, 10)).toBe(30);
    expect(valueAtRatio(2, 0, 100, 10)).toBe(100);
  });
});

describe("createSlider: one thumb", () => {
  it("renders the ARIA of a slider", () => {
    const { thumbs } = mount(1, {
      values: [40],
      min: 0,
      max: 200,
      getValueText: (value) => `${value} km`,
    });
    const [thumb] = thumbs;
    expect(thumb.getAttribute("tabindex")).toBe("0");
    expect(thumb.getAttribute("aria-valuemin")).toBe("0");
    expect(thumb.getAttribute("aria-valuemax")).toBe("200");
    expect(thumb.getAttribute("aria-valuenow")).toBe("40");
    expect(thumb.getAttribute("aria-valuetext")).toBe("40 km");
    expect(thumb.getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("arrows move one step, PageUp / PageDown ten, Home / End to the ends", () => {
    const { thumbs, onChange, onCommit, instance } = mount(1, { values: [50], step: 2 });
    const [thumb] = thumbs;
    const check = (key: string, expected: number) => {
      expect(press(thumb, key).defaultPrevented).toBe(true);
      expect(instance.getValues()).toEqual([expected]);
    };
    check("ArrowRight", 52);
    check("ArrowUp", 54);
    check("ArrowLeft", 52);
    check("ArrowDown", 50);
    check("PageUp", 70);
    check("PageDown", 50);
    check("End", 100);
    check("ArrowRight", 100);
    check("Home", 0);
    check("ArrowLeft", 0);
    expect(onChange).toHaveBeenLastCalledWith([0]);
    expect(onCommit).toHaveBeenCalledTimes(10);
    expect(thumb.getAttribute("aria-valuenow")).toBe("0");
    expect(press(thumb, "a").defaultPrevented).toBe(false);
  });

  it("clamps and snaps initial and synced values, without calling back", () => {
    const { instance, onChange, thumbs } = mount(1, { values: [7], step: 5 });
    expect(instance.getValues()).toEqual([5]);
    instance.setValues([1000]);
    expect(instance.getValues()).toEqual([100]);
    expect(thumbs[0].getAttribute("aria-valuenow")).toBe("100");
    expect(onChange).not.toHaveBeenCalled();
    const defaulted = mount(1, { min: 10 });
    expect(defaulted.instance.getValues()).toEqual([10]);
  });

  it("a largeStep changes PageUp; disabled ignores keys and leaves the tab order", () => {
    const { thumbs, instance } = mount(1, { values: [0], largeStep: 5 });
    press(thumbs[0], "PageUp");
    expect(instance.getValues()).toEqual([5]);
    instance.setOptions({ disabled: true });
    expect(thumbs[0].getAttribute("tabindex")).toBe("-1");
    expect(thumbs[0].getAttribute("aria-disabled")).toBe("true");
    press(thumbs[0], "PageUp");
    expect(instance.getValues()).toEqual([5]);
    instance.setOptions({ disabled: false, min: 10, max: 20, step: 5, orientation: "vertical" });
    expect(instance.getValues()).toEqual([10]);
    expect(thumbs[0].hasAttribute("aria-disabled")).toBe(false);
    expect(thumbs[0].getAttribute("aria-orientation")).toBe("vertical");
    instance.setOptions({ largeStep: 1, minStepsBetween: 0, getValueText: (v) => `#${v}` });
    expect(thumbs[0].getAttribute("aria-valuetext")).toBe("#10");
  });

  it("keys from outside a thumb are ignored", () => {
    const { element, instance } = mount(1, { values: [5] });
    press(element, "ArrowRight");
    expect(instance.getValues()).toEqual([5]);
  });
});

describe("createSlider: two thumbs (a range)", () => {
  it("each thumb's bounds are its neighbour: they never cross", () => {
    const { thumbs, instance } = mount(2, { values: [20, 60] });
    const [low, high] = thumbs;
    expect(low.getAttribute("aria-valuemax")).toBe("60");
    expect(high.getAttribute("aria-valuemin")).toBe("20");

    press(low, "End");
    expect(instance.getValues()).toEqual([60, 60]);
    press(low, "ArrowRight");
    expect(instance.getValues()).toEqual([60, 60]);
    press(high, "Home");
    expect(instance.getValues()).toEqual([60, 60]);
    press(high, "End");
    press(low, "Home");
    expect(instance.getValues()).toEqual([0, 100]);
  });

  it("keeps minStepsBetween apart, and orders crossed values it is given", () => {
    const { thumbs, instance } = mount(2, { values: [20, 60], minStepsBetween: 5 });
    press(thumbs[0], "End");
    expect(instance.getValues()).toEqual([55, 60]);
    instance.setValues([80, 30]);
    expect(instance.getValues()).toEqual([80, 80]);
  });
});

describe("createSlider: pointer", () => {
  it("a press on the track moves the nearest thumb there, and a drag follows", () => {
    const { element, thumbs, instance, onCommit } = mount(2, { values: [20, 80] });
    fakeTrack(element, { left: 0, width: 200 });
    pointer(element, "pointerdown", 60);
    expect(instance.getValues()).toEqual([30, 80]);
    expect(document.activeElement).toBe(thumbs[0]);
    pointer(element, "pointermove", 100);
    expect(instance.getValues()).toEqual([50, 80]);
    pointer(element, "pointermove", 190);
    expect(instance.getValues()).toEqual([80, 80]);
    pointer(element, "pointerup", 190);
    expect(onCommit).toHaveBeenLastCalledWith([80, 80]);
    pointer(element, "pointermove", 10);
    expect(instance.getValues()).toEqual([80, 80]);
    pointer(element, "pointerup", 10);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it("between two thumbs at the same value, the side of the press decides", () => {
    const { element, instance } = mount(2, { values: [50, 50] });
    fakeTrack(element, { left: 0, width: 100 });
    pointer(element, "pointerdown", 70);
    expect(instance.getValues()).toEqual([50, 70]);
    pointer(element, "pointerup", 70);
    pointer(element, "pointerdown", 10);
    expect(instance.getValues()).toEqual([10, 70]);
  });

  it("pressing a thumb drags that thumb; vertical sliders count from the bottom", () => {
    const { element, thumbs, instance } = mount(1, { values: [0], orientation: "vertical" });
    fakeTrack(element, { left: 0, width: 10, top: 0 });
    pointer(thumbs[0], "pointerdown", 0, 100);
    expect(instance.getValues()).toEqual([0]);
    pointer(element, "pointermove", 0, 25);
    expect(instance.getValues()).toEqual([75]);
  });

  it("ignores other buttons and a disabled slider", () => {
    const { element, instance } = mount(1, { values: [0] });
    fakeTrack(element, { left: 0, width: 100 });
    const right = new MouseEvent("pointerdown", { bubbles: true, button: 2, clientX: 50 });
    element.dispatchEvent(right);
    expect(instance.getValues()).toEqual([0]);
    instance.setOptions({ disabled: true });
    pointer(element, "pointerdown", 50);
    expect(instance.getValues()).toEqual([0]);
  });
});
