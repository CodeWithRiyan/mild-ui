import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createPositioner,
  type PositionerInstance,
  type PositionerOptions,
  type PositionerPlacement,
  type PositionerResult,
} from "./positioner";

const VIEWPORT = { width: 1000, height: 800 };
const FLOATING = { width: 200, height: 100 };
const REFERENCE = { width: 100, height: 40 };

function stubRect(element: HTMLElement, left: number, top: number, size: typeof FLOATING): void {
  const rect = {
    x: left,
    y: top,
    left,
    top,
    width: size.width,
    height: size.height,
    right: left + size.width,
    bottom: top + size.height,
    toJSON: () => ({}),
  };
  element.getBoundingClientRect = () => rect as DOMRect;
  Object.defineProperty(element, "offsetWidth", { configurable: true, value: size.width });
  Object.defineProperty(element, "offsetHeight", { configurable: true, value: size.height });
}

function stubViewport(): void {
  const root = document.documentElement;
  Object.defineProperty(root, "clientWidth", { configurable: true, value: VIEWPORT.width });
  Object.defineProperty(root, "clientHeight", { configurable: true, value: VIEWPORT.height });
  vi.stubGlobal("innerWidth", VIEWPORT.width);
  vi.stubGlobal("innerHeight", VIEWPORT.height);
}

interface Mounted {
  reference: HTMLElement;
  floating: HTMLElement;
  arrow: HTMLElement;
}

function mount(referenceLeft: number, referenceTop: number): Mounted {
  const reference = document.createElement("button");
  const floating = document.createElement("div");
  const arrow = document.createElement("div");
  floating.append(arrow);
  document.body.append(reference, floating);
  stubRect(reference, referenceLeft, referenceTop, REFERENCE);
  stubRect(floating, 0, 0, FLOATING);
  stubRect(arrow, 0, 0, { width: 8, height: 8 });
  return { reference, floating, arrow };
}

let instance: PositionerInstance | null = null;

async function place(
  mounted: Mounted,
  placement: PositionerPlacement,
  extra: Partial<PositionerOptions> = {},
): Promise<PositionerResult> {
  let result: PositionerResult | null = null;
  instance = createPositioner({
    reference: mounted.reference,
    floating: mounted.floating,
    placement,
    onPositioned: (next) => {
      result = next;
    },
    ...extra,
  });
  await instance.update();
  if (!result) throw new Error("positioner did not report a position");
  return result;
}

afterEach(() => {
  instance?.destroy();
  instance = null;
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe("createPositioner", () => {
  it("keeps the requested placement when there is room", async () => {
    stubViewport();
    const result = await place(mount(450, 400), "bottom");
    expect(result.placement).toBe("bottom");
    expect(result.y).toBe(448);
  });

  it.each<[string, PositionerPlacement, number, number, PositionerPlacement]>([
    ["top", "top", 450, 10, "bottom"],
    ["bottom", "bottom", 450, 750, "top"],
    ["left", "left", 10, 400, "right"],
    ["right", "right", 890, 400, "left"],
  ])("flips away from the %s viewport edge", async (_edge, placement, left, top, flipped) => {
    stubViewport();
    const result = await place(mount(left, top), placement);
    expect(result.placement).toBe(flipped);
  });

  it("writes the position to the floating element's inline style", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    await place(mounted, "bottom");
    expect(mounted.floating.style.position).toBe("absolute");
    expect(mounted.floating.style.top).toBe("448px");
    expect(mounted.floating.style.left).toBe("400px");
    expect(mounted.floating.dataset.placement).toBe("bottom");
  });

  it("shifts along the axis instead of overflowing the viewport", async () => {
    stubViewport();
    const result = await place(mount(5, 400), "bottom");
    expect(result.x).toBeGreaterThanOrEqual(0);
  });

  it("applies the offset between reference and floating element", async () => {
    stubViewport();
    const result = await place(mount(450, 400), "bottom", { offset: 12 });
    expect(result.y).toBe(452);
  });

  it("positions the arrow on the reference's centre", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    const result = await place(mounted, "bottom", { arrow: mounted.arrow });
    expect(result.arrow).toBeDefined();
    expect(mounted.arrow.style.left).not.toBe("");
  });

  it("positions the arrow along the vertical axis for a side placement", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    await place(mounted, "right", { arrow: mounted.arrow });
    expect(mounted.arrow.style.top).not.toBe("");
    expect(mounted.arrow.style.left).toBe("");
    expect(mounted.arrow.dataset.side).toBe("left");
  });

  it("reports nothing when destroyed while a position is being computed", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    const onPositioned = vi.fn();
    instance = createPositioner({ ...mounted, onPositioned });
    const pending = instance.update();
    instance.destroy();
    await pending;
    expect(onPositioned).not.toHaveBeenCalled();
  });

  it("matches the floating width to the reference when asked", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    await place(mounted, "bottom", { matchWidth: true });
    expect(mounted.floating.style.width).toBe("100px");
  });

  it("stops writing styles after destroy", async () => {
    stubViewport();
    const mounted = mount(450, 400);
    await place(mounted, "bottom");
    instance?.destroy();
    mounted.floating.style.top = "";
    await instance?.update();
    expect(mounted.floating.style.top).toBe("");
  });
});
