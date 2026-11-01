import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clampIndex,
  describeSlide,
  indicatorTarget,
  nextIndex,
  prefersReducedMotion,
  previousIndex,
  shouldAutoplay,
} from "./carousel";

describe("clampIndex", () => {
  it("keeps the index inside the slides", () => {
    expect(clampIndex(-1, 3)).toBe(0);
    expect(clampIndex(7, 3)).toBe(2);
    expect(clampIndex(1.6, 3)).toBe(1);
    expect(clampIndex(Number.NaN, 3)).toBe(0);
    expect(clampIndex(2, 0)).toBe(0);
  });
});

describe("nextIndex / previousIndex", () => {
  it("wraps when looping", () => {
    expect(nextIndex(2, 3, true)).toBe(0);
    expect(previousIndex(0, 3, true)).toBe(2);
  });

  it("stops at the ends when not looping", () => {
    expect(nextIndex(2, 3, false)).toBe(2);
    expect(previousIndex(0, 3, false)).toBe(0);
    expect(nextIndex(0, 3, false)).toBe(1);
    expect(previousIndex(2, 3, false)).toBe(1);
  });

  it("copes with no slides", () => {
    expect(nextIndex(0, 0, true)).toBe(0);
    expect(previousIndex(0, 0, true)).toBe(0);
  });
});

describe("shouldAutoplay", () => {
  const base = { autoplay: true, count: 3 };

  it("plays only when asked, with more than one slide and nothing holding it back", () => {
    expect(shouldAutoplay(base)).toBe(true);
    expect(shouldAutoplay({ ...base, autoplay: false })).toBe(false);
    expect(shouldAutoplay({ ...base, count: 1 })).toBe(false);
  });

  it("pauses for the pause button, hover, focus and reduced motion", () => {
    expect(shouldAutoplay({ ...base, paused: true })).toBe(false);
    expect(shouldAutoplay({ ...base, hovered: true })).toBe(false);
    expect(shouldAutoplay({ ...base, focused: true })).toBe(false);
    expect(shouldAutoplay({ ...base, reducedMotion: true })).toBe(false);
  });
});

describe("indicatorTarget", () => {
  it("moves with Arrow, Home and End and wraps", () => {
    expect(indicatorTarget("ArrowRight", 0, 3)).toBe(1);
    expect(indicatorTarget("ArrowRight", 2, 3)).toBe(0);
    expect(indicatorTarget("ArrowLeft", 0, 3)).toBe(2);
    expect(indicatorTarget("Home", 2, 3)).toBe(0);
    expect(indicatorTarget("End", 0, 3)).toBe(2);
    expect(indicatorTarget("a", 0, 3)).toBeNull();
  });

  it("mirrors the arrows in a right-to-left page", () => {
    expect(indicatorTarget("ArrowLeft", 0, 3, true)).toBe(1);
    expect(indicatorTarget("ArrowRight", 0, 3, true)).toBe(2);
  });
});

describe("describeSlide / prefersReducedMotion", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("names a slide by position", () => {
    expect(describeSlide(0, 5)).toBe("1 of 5");
  });

  it("reads the media query and tolerates a missing matchMedia", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    expect(prefersReducedMotion()).toBe(true);
    vi.stubGlobal("matchMedia", undefined);
    expect(prefersReducedMotion()).toBe(false);
  });
});
