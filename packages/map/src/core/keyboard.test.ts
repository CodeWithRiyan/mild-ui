import { describe, expect, it } from "vitest";
import { KEYBOARD_PAN_STEP, KEYBOARD_PAN_STEP_LARGE, keyboardAction } from "./keyboard";

describe("keyboardAction", () => {
  it.each([
    ["ArrowLeft", { type: "pan", dx: -KEYBOARD_PAN_STEP, dy: 0 }],
    ["ArrowRight", { type: "pan", dx: KEYBOARD_PAN_STEP, dy: 0 }],
    ["ArrowUp", { type: "pan", dx: 0, dy: -KEYBOARD_PAN_STEP }],
    ["ArrowDown", { type: "pan", dx: 0, dy: KEYBOARD_PAN_STEP }],
  ])("%s pans by one step", (key, expected) => {
    expect(keyboardAction(key, false)).toEqual(expected);
  });

  it("pans by a larger step while Shift is held", () => {
    expect(keyboardAction("ArrowDown", true)).toEqual({
      type: "pan",
      dx: 0,
      dy: KEYBOARD_PAN_STEP_LARGE,
    });
  });

  it.each(["+", "="])("%s zooms in", (key) => {
    expect(keyboardAction(key, false)).toEqual({ type: "zoom", direction: "in" });
  });

  it.each(["-", "_"])("%s zooms out", (key) => {
    expect(keyboardAction(key, false)).toEqual({ type: "zoom", direction: "out" });
  });

  it("ignores other keys", () => {
    expect(keyboardAction("a", false)).toBeNull();
    expect(keyboardAction("Enter", false)).toBeNull();
  });
});
