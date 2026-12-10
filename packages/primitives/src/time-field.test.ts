import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTimeField,
  formatTime,
  pad2,
  parseTime,
  type TimeFieldInstance,
  type TimeFieldOptions,
  isTimeInRange,
  timeRanges,
  settleTime,
} from "./time-field";

const created: TimeFieldInstance[] = [];

function mount(options: Partial<TimeFieldOptions> = {}) {
  const element = document.createElement("div");
  element.innerHTML = `<span data-segment="hour"></span>:<span data-segment="minute"></span><span data-segment="period"></span>`;
  document.body.append(element);
  const onChange = vi.fn();
  const instance = createTimeField({ element, onChange, ...options });
  created.push(instance);
  const [hour, minute] = element.querySelectorAll<HTMLElement>("[data-segment]");
  return { element, hour, minute, onChange, instance };
}

function press(key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("createTimeField: ARIA", () => {
  it("makes each segment a spinbutton with its range and value", () => {
    const { hour, minute } = mount({ value: { hour: 9, minute: null } });
    expect(hour.getAttribute("role")).toBe("spinbutton");
    expect(hour.getAttribute("tabindex")).toBe("0");
    expect(hour.getAttribute("aria-valuemax")).toBe("23");
    expect(hour.getAttribute("aria-valuenow")).toBe("9");
    expect(hour.getAttribute("aria-valuetext")).toBe("09");
    expect(minute.getAttribute("aria-valuemax")).toBe("59");
    expect(minute.hasAttribute("aria-valuenow")).toBe(false);
    expect(minute.getAttribute("aria-valuetext")).toBe("Empty");
  });

  it("disabled and read-only", () => {
    const { hour, instance } = mount({ disabled: true });
    expect(hour.getAttribute("tabindex")).toBe("-1");
    expect(hour.getAttribute("aria-disabled")).toBe("true");
    instance.setOptions({ disabled: false, readOnly: true });
    expect(hour.getAttribute("aria-readonly")).toBe("true");
    hour.focus();
    press("ArrowUp");
    expect(instance.getValue()).toEqual({ hour: null, minute: null });
    instance.setOptions({ readOnly: false });
    expect(hour.hasAttribute("aria-readonly")).toBe(false);
  });
});

describe("createTimeField: keys", () => {
  it("arrows step and wrap; Page keys jump; Home / End; Backspace clears", () => {
    const { hour, minute, instance, onChange } = mount({ value: { hour: 23, minute: 0 } });
    hour.focus();
    const check = (key: string, expected: { hour: number | null; minute: number | null }) => {
      expect(press(key).defaultPrevented).toBe(true);
      expect(instance.getValue()).toEqual(expected);
    };
    check("ArrowUp", { hour: 0, minute: 0 });
    check("ArrowDown", { hour: 23, minute: 0 });
    check("PageDown", { hour: 17, minute: 0 });
    check("PageUp", { hour: 23, minute: 0 });
    check("Home", { hour: 0, minute: 0 });
    check("End", { hour: 23, minute: 0 });
    check("ArrowRight", { hour: 23, minute: 0 });
    expect(document.activeElement).toBe(minute);
    check("ArrowDown", { hour: 23, minute: 59 });
    check("PageUp", { hour: 23, minute: 9 });
    check("Backspace", { hour: 23, minute: null });
    check("ArrowLeft", { hour: 23, minute: null });
    expect(document.activeElement).toBe(hour);
    expect(onChange).toHaveBeenLastCalledWith({ hour: 23, minute: null });
    expect(press("x").defaultPrevented).toBe(false);
  });

  it("empty segments start at 0 going up and at the top going down; minuteStep", () => {
    const { hour, minute, instance } = mount({ minuteStep: 15 });
    hour.focus();
    press("ArrowDown");
    expect(instance.getValue().hour).toBe(23);
    minute.focus();
    press("ArrowDown");
    expect(instance.getValue().minute).toBe(45);
    press("ArrowUp");
    expect(instance.getValue().minute).toBe(0);
    instance.setValue({ hour: null, minute: null });
    press("PageDown");
    expect(instance.getValue().minute).toBe(59);
    instance.setValue({ hour: null, minute: null });
    press("PageUp");
    expect(instance.getValue().minute).toBe(0);
    instance.setValue({ hour: null, minute: null });
    press("ArrowUp");
    expect(instance.getValue().minute).toBe(0);
    press("Delete");
    expect(instance.getValue().minute).toBeNull();
  });
});

describe("createTimeField: typing", () => {
  it("two digits set the hour and move on to the minutes", () => {
    const { hour, minute, instance } = mount();
    hour.focus();
    press("1");
    expect(instance.getValue().hour).toBe(1);
    expect(document.activeElement).toBe(hour);
    press("4");
    expect(instance.getValue().hour).toBe(14);
    expect(document.activeElement).toBe(minute);
    press("3");
    press("0");
    expect(instance.getValue()).toEqual({ hour: 14, minute: 30 });
  });

  it("a digit that cannot start two (hours 3-9, minutes 6-9) is complete on its own", () => {
    const { hour, minute, instance } = mount();
    hour.focus();
    press("9");
    expect(instance.getValue().hour).toBe(9);
    expect(document.activeElement).toBe(minute);
    press("7");
    expect(instance.getValue().minute).toBe(7);
  });

  it("a pause starts over; a number too big keeps the last digit", () => {
    const { hour, instance } = mount();
    hour.focus();
    press("1");
    vi.advanceTimersByTime(1000);
    press("2");
    expect(instance.getValue().hour).toBe(2);
    press("9");
    // "29" is not an hour: 09 instead.
    expect(instance.getValue().hour).toBe(9);
  });

  it("keys from elsewhere are ignored", () => {
    const { element, instance } = mount();
    const other = element.querySelector<HTMLElement>('[data-segment="period"]')!;
    other.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    element.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(instance.getValue()).toEqual({ hour: null, minute: null });
  });
});

describe("time text", () => {
  it("pads, reads and writes HH:mm", () => {
    expect(pad2(null)).toBe("--");
    expect(pad2(7)).toBe("07");
    expect(parseTime("9:05")).toEqual({ hour: 9, minute: 5 });
    expect(parseTime("24:00")).toBeNull();
    expect(parseTime("09:60")).toBeNull();
    expect(parseTime("noon")).toBeNull();
    expect(parseTime(undefined)).toBeNull();
    expect(formatTime({ hour: 9, minute: 5 })).toBe("09:05");
  });
});

describe("createTimeField: min and max", () => {
  const noon = { hour: 12, minute: 0 };

  it("the hours stop at max's; in its hour the only minute is locked", () => {
    const { hour, minute, instance, onChange } = mount({
      value: { hour: 11, minute: 59 },
      max: noon,
    });
    expect(hour.getAttribute("aria-valuemax")).toBe("12");
    expect(minute.getAttribute("aria-valuemax")).toBe("59");
    hour.focus();
    press("ArrowUp");
    // 12:59 is past max: the minute is pulled to 00 and locked.
    expect(instance.getValue()).toEqual({ hour: 12, minute: 0 });
    expect(onChange).toHaveBeenLastCalledWith({ hour: 12, minute: 0 });
    expect(minute.getAttribute("aria-valuemax")).toBe("0");
    expect(minute.getAttribute("aria-readonly")).toBe("true");
    minute.focus();
    for (const key of ["ArrowUp", "ArrowDown", "End", "5", "Backspace"]) {
      expect(press(key).defaultPrevented).toBe(true);
    }
    expect(press("x").defaultPrevented).toBe(false);
    expect(instance.getValue()).toEqual({ hour: 12, minute: 0 });
    press("ArrowLeft");
    expect(document.activeElement).toBe(hour);
    press("ArrowUp");
    // Wraps inside the range, and the minute is free again.
    expect(instance.getValue()).toEqual({ hour: 0, minute: 0 });
    expect(minute.hasAttribute("aria-readonly")).toBe(false);
    press("End");
    expect(instance.getValue()).toEqual({ hour: 12, minute: 0 });
    press("PageUp");
    expect(instance.getValue()).toEqual({ hour: 5, minute: 0 });
  });

  it("typing: a digit that cannot start a longer hour moves on; too big starts over", () => {
    const { hour, minute, instance } = mount({ max: noon });
    hour.focus();
    press("1");
    expect(document.activeElement).toBe(hour);
    press("2");
    expect(instance.getValue()).toEqual({ hour: 12, minute: 0 });
    expect(document.activeElement).toBe(minute);
    hour.focus();
    press("1");
    press("4");
    // 14 is past 12: starts over with 4, which cannot start a longer hour.
    expect(instance.getValue()).toEqual({ hour: 4, minute: 0 });
    expect(document.activeElement).toBe(minute);
    press("7");
    expect(instance.getValue()).toEqual({ hour: 4, minute: 7 });
  });

  it("min: the first hour's minutes start at min's; values from outside step from the nearest end", () => {
    const { hour, minute, instance } = mount({
      value: { hour: 20, minute: 10 },
      min: { hour: 8, minute: 30 },
      max: { hour: 17, minute: 45 },
    });
    hour.focus();
    press("ArrowUp");
    // 20 is past 17: from 17, up wraps to 8, and the minute moves into 30-59.
    expect(instance.getValue()).toEqual({ hour: 8, minute: 30 });
    expect(minute.getAttribute("aria-valuemin")).toBe("30");
    instance.setOptions({ min: { hour: 0, minute: 0 }, max: { hour: 23, minute: 59 } });
    expect(hour.getAttribute("aria-valuemax")).toBe("23");
    expect(minute.getAttribute("aria-valuemin")).toBe("0");
  });

  it("timeRanges and isTimeInRange", () => {
    expect(timeRanges(null)).toEqual({ hour: { min: 0, max: 23 }, minute: { min: 0, max: 59 } });
    expect(timeRanges(12, undefined, noon).minute).toEqual({ min: 0, max: 0 });
    expect(isTimeInRange({ hour: 12, minute: 0 }, undefined, noon)).toBe(true);
    expect(isTimeInRange({ hour: 12, minute: 59 }, undefined, noon)).toBe(false);
    expect(isTimeInRange({ hour: 7, minute: 0 }, { hour: 8, minute: 0 })).toBe(false);
    expect(isTimeInRange({ hour: 23, minute: 59 })).toBe(true);
    expect(settleTime({ hour: 12, minute: 59 }, undefined, noon)).toEqual({ hour: 12, minute: 0 });
    expect(settleTime({ hour: 12, minute: null }, undefined, noon)).toEqual({
      hour: 12,
      minute: 0,
    });
    expect(settleTime({ hour: 8, minute: 10 }, { hour: 8, minute: 30 })).toEqual({
      hour: 8,
      minute: 30,
    });
    expect(settleTime({ hour: 9, minute: null })).toEqual({ hour: 9, minute: null });
    expect(settleTime({ hour: null, minute: 5 })).toEqual({ hour: null, minute: 5 });
  });
});
