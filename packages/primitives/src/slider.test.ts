import { afterEach, describe, expect, it, vi } from "vitest";
import { createSlider, type SliderOptions } from "./slider";

const TRACK_WIDTH = 200;
const TRACK_HEIGHT = 100;

function mount(thumbCount = 1): { track: HTMLElement; thumbs: HTMLElement[] } {
  const track = document.createElement("div");
  const thumbs = Array.from({ length: thumbCount }, () => document.createElement("span"));
  track.append(...thumbs);
  document.body.append(track);
  track.getBoundingClientRect = () =>
    ({
      left: 0,
      right: TRACK_WIDTH,
      top: 0,
      bottom: TRACK_HEIGHT,
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect;
  return { track, thumbs };
}

function setup(
  overrides: Partial<SliderOptions> & { thumbCount?: number } = {},
): ReturnType<typeof createSlider> & { thumbs: HTMLElement[]; track: HTMLElement } {
  const { thumbCount = overrides.values?.length ?? 1, ...rest } = overrides;
  const { track, thumbs } = mount(thumbCount);
  const slider = createSlider({ element: track, thumbs, values: [50], ...rest });
  return Object.assign(slider, { thumbs, track });
}

function press(element: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
}

function pointer(
  target: EventTarget,
  type: string,
  point: { x?: number; y?: number; button?: number },
): void {
  target.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: point.x ?? 0,
      clientY: point.y ?? 0,
      button: point.button ?? 0,
    }),
  );
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createSlider: ARIA wiring", () => {
  it("marks every thumb as a focusable slider with its value and bounds", () => {
    const { thumbs } = setup({ values: [20, 60], min: 0, max: 100 });

    expect(thumbs.map((thumb) => thumb.getAttribute("role"))).toEqual(["slider", "slider"]);
    expect(thumbs.map((thumb) => thumb.getAttribute("tabindex"))).toEqual(["0", "0"]);
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual(["20", "60"]);
    // A thumb may not pass its neighbour, so the neighbour is its bound.
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-valuemin"))).toEqual(["0", "20"]);
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-valuemax"))).toEqual(["60", "100"]);
    expect(thumbs[0]?.getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("clamps and snaps the initial values to the step", () => {
    const slider = setup({ values: [137], min: 0, max: 100, step: 10 });
    expect(slider.getValues()).toEqual([100]);

    const snapped = setup({ values: [34], min: 0, max: 100, step: 10 });
    expect(snapped.getValues()).toEqual([30]);
  });

  it("takes the thumbs out of the tab order and flags them disabled", () => {
    const { thumbs } = setup({ disabled: true });

    expect(thumbs[0]?.getAttribute("tabindex")).toBe("-1");
    expect(thumbs[0]?.getAttribute("aria-disabled")).toBe("true");
  });

  it("keeps a decimal step free of floating point drift", () => {
    const slider = setup({ values: [0], min: 0, max: 1, step: 0.1 });
    const thumb = slider.thumbs[0] as HTMLElement;

    for (let i = 0; i < 3; i += 1) press(thumb, "ArrowRight");

    expect(slider.getValues()).toEqual([0.3]);
  });
});

describe("createSlider: keyboard (APG slider pattern)", () => {
  it.each([
    ["ArrowRight", 51],
    ["ArrowUp", 51],
    ["ArrowLeft", 49],
    ["ArrowDown", 49],
    ["PageUp", 60],
    ["PageDown", 40],
    ["Home", 0],
    ["End", 100],
  ])("%s moves 50 to %i", (key, expected) => {
    const onChange = vi.fn();
    const slider = setup({ onChange });

    const event = press(slider.thumbs[0] as HTMLElement, key);

    expect(slider.getValues()).toEqual([expected]);
    expect(onChange).toHaveBeenCalledWith([expected]);
    expect(event.defaultPrevented).toBe(true);
  });

  it("honours a custom large step", () => {
    const slider = setup({ largeStep: 25 });
    press(slider.thumbs[0] as HTMLElement, "PageUp");
    expect(slider.getValues()).toEqual([75]);
  });

  it("reports the moved values to onChangeEnd even when onChange resets the slider", () => {
    const onChangeEnd = vi.fn();
    const slider = setup({ onChange: () => slider.setValues([50]), onChangeEnd });

    press(slider.thumbs[0] as HTMLElement, "ArrowRight");

    expect(onChangeEnd).toHaveBeenCalledWith([51]);
  });

  it("stays put and does not call onChange at the end of the range", () => {
    const onChange = vi.fn();
    const slider = setup({ values: [100], onChange });

    press(slider.thumbs[0] as HTMLElement, "ArrowRight");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores other keys and modified shortcuts", () => {
    const onChange = vi.fn();
    const slider = setup({ onChange });
    const thumb = slider.thumbs[0] as HTMLElement;

    expect(press(thumb, "a").defaultPrevented).toBe(false);
    thumb.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", altKey: true, cancelable: true }),
    );

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores keys while disabled", () => {
    const onChange = vi.fn();
    const slider = setup({ disabled: true, onChange });

    press(slider.thumbs[0] as HTMLElement, "ArrowRight");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("reverses the horizontal arrows in right-to-left layouts", () => {
    const slider = setup({ dir: "rtl" });
    const thumb = slider.thumbs[0] as HTMLElement;

    press(thumb, "ArrowLeft");
    expect(slider.getValues()).toEqual([51]);
    press(thumb, "ArrowRight");
    press(thumb, "ArrowRight");
    expect(slider.getValues()).toEqual([49]);
  });

  it("keeps vertical arrows pointing the same way in right-to-left layouts", () => {
    const slider = setup({ dir: "rtl", orientation: "vertical" });
    press(slider.thumbs[0] as HTMLElement, "ArrowUp");
    expect(slider.getValues()).toEqual([51]);
  });

  it("stops a range thumb at its neighbour", () => {
    const slider = setup({ values: [40, 60] });
    const [low, high] = slider.thumbs as [HTMLElement, HTMLElement];

    press(low, "End");
    expect(slider.getValues()).toEqual([60, 60]);
    press(high, "Home");
    expect(slider.getValues()).toEqual([60, 60]);
    expect(high.getAttribute("aria-valuemin")).toBe("60");
  });
});

describe("createSlider: pointer", () => {
  it("moves the nearest thumb to the clicked point and reports the end of the drag", () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    const slider = setup({ onChange, onChangeEnd });

    pointer(slider.track, "pointerdown", { x: 150 });
    expect(slider.getValues()).toEqual([75]);
    expect(document.activeElement).toBe(slider.thumbs[0]);

    pointer(document, "pointermove", { x: 40 });
    expect(slider.getValues()).toEqual([20]);

    pointer(document, "pointerup", { x: 40 });
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).toHaveBeenCalledWith([20]);

    pointer(document, "pointermove", { x: 180 });
    expect(slider.getValues()).toEqual([20]);
  });

  it("drags a thumb it was pressed on", () => {
    const slider = setup({ values: [10, 90] });
    const high = slider.thumbs[1] as HTMLElement;

    pointer(high, "pointerdown", { x: 180 });
    pointer(document, "pointermove", { x: 100 });

    expect(slider.getValues()).toEqual([10, 50]);
  });

  it("picks the closest thumb of a range", () => {
    const slider = setup({ values: [10, 90] });

    pointer(slider.track, "pointerdown", { x: 40 });
    expect(slider.getValues()).toEqual([20, 90]);
    pointer(document, "pointerup", {});

    pointer(slider.track, "pointerdown", { x: 150 });
    expect(slider.getValues()).toEqual([20, 75]);
    pointer(document, "pointerup", {});
  });

  it("sends a click between two coincident thumbs towards the side it landed on", () => {
    const slider = setup({ values: [50, 50] });

    pointer(slider.track, "pointerdown", { x: 160 });
    expect(slider.getValues()).toEqual([50, 80]);
    pointer(document, "pointerup", {});

    const other = setup({ values: [50, 50] });
    pointer(other.track, "pointerdown", { x: 40 });
    expect(other.getValues()).toEqual([20, 50]);
  });

  it("measures from the bottom for a vertical slider", () => {
    const slider = setup({ orientation: "vertical" });

    pointer(slider.track, "pointerdown", { y: 25 });

    expect(slider.getValues()).toEqual([75]);
  });

  it("measures from the right for a right-to-left slider", () => {
    const slider = setup({ dir: "rtl" });

    pointer(slider.track, "pointerdown", { x: 50 });

    expect(slider.getValues()).toEqual([75]);
  });

  it("clamps points outside the track", () => {
    const slider = setup();

    pointer(slider.track, "pointerdown", { x: 999 });
    expect(slider.getValues()).toEqual([100]);
    pointer(document, "pointermove", { x: -50 });
    expect(slider.getValues()).toEqual([0]);
  });

  it("ignores secondary buttons and a disabled slider", () => {
    const onChange = vi.fn();
    const slider = setup({ onChange });
    pointer(slider.track, "pointerdown", { x: 150, button: 2 });
    slider.setOptions({ disabled: true });
    pointer(slider.track, "pointerdown", { x: 150 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not divide by a zero-width track", () => {
    const slider = setup();
    slider.track.getBoundingClientRect = () => ({ left: 0, width: 0, height: 0 }) as DOMRect;

    pointer(slider.track, "pointerdown", { x: 10 });

    expect(slider.getValues()).toEqual([0]);
  });
});

describe("createSlider: controlled updates", () => {
  it("setValues re-renders without calling onChange", () => {
    const onChange = vi.fn();
    const slider = setup({ onChange });

    slider.setValues([80]);

    expect(slider.thumbs[0]?.getAttribute("aria-valuenow")).toBe("80");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("setOptions re-clamps the values to the new range", () => {
    const slider = setup({ values: [90] });

    slider.setOptions({ max: 60, orientation: "vertical" });

    expect(slider.getValues()).toEqual([60]);
    expect(slider.thumbs[0]?.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("falls back to a step of one for a non-positive step", () => {
    const slider = setup({ step: 0 });
    press(slider.thumbs[0] as HTMLElement, "ArrowRight");
    expect(slider.getValues()).toEqual([51]);
  });

  it("stops listening after destroy", () => {
    const slider = setup();
    slider.destroy();

    press(slider.thumbs[0] as HTMLElement, "ArrowRight");
    pointer(slider.track, "pointerdown", { x: 150 });

    expect(slider.getValues()).toEqual([50]);
  });

  it("releases an unfinished drag on destroy", () => {
    const slider = setup();
    pointer(slider.track, "pointerdown", { x: 100 });
    slider.destroy();

    pointer(document, "pointermove", { x: 10 });

    expect(slider.getValues()).toEqual([50]);
  });
});
