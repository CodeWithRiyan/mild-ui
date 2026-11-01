import { describe, expect, it } from "vitest";
import { canNavigateTo, clampStep, describeStep, getStepStatus } from "./stepper";

describe("clampStep", () => {
  it("keeps the step inside 0..count-1 and handles no steps", () => {
    expect(clampStep(-3, 4)).toBe(0);
    expect(clampStep(9, 4)).toBe(3);
    expect(clampStep(2.8, 4)).toBe(2);
    expect(clampStep(Number.NaN, 4)).toBe(0);
    expect(clampStep(2, 0)).toBe(0);
  });
});

describe("getStepStatus", () => {
  it("is complete before the current step, current on it and upcoming after", () => {
    expect([0, 1, 2].map((index) => getStepStatus(index, 1))).toEqual([
      "complete",
      "current",
      "upcoming",
    ]);
  });

  it("an error flag wins over the position", () => {
    expect(getStepStatus(0, 2, [0])).toBe("error");
    expect(getStepStatus(2, 2, [2])).toBe("error");
  });
});

describe("canNavigateTo", () => {
  it("allows any step in range when not linear", () => {
    expect(canNavigateTo(3, 0, { count: 4 })).toBe(true);
    expect(canNavigateTo(4, 0, { count: 4 })).toBe(false);
    expect(canNavigateTo(-1, 0, { count: 4 })).toBe(false);
  });

  it("linear only reaches completed steps and the current one", () => {
    expect(canNavigateTo(1, 2, { count: 4, linear: true })).toBe(true);
    expect(canNavigateTo(3, 2, { count: 4, linear: true })).toBe(false);
  });

  it("never reaches a disabled step", () => {
    expect(canNavigateTo(1, 0, { count: 4, disabledSteps: [1] })).toBe(false);
  });
});

describe("describeStep", () => {
  it("announces position and label", () => {
    expect(describeStep(1, 4, "Address")).toBe("Step 2 of 4: Address");
  });
});
