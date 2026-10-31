import { afterEach, describe, expect, it, vi } from "vitest";
import { mockLayout } from "../test-utils/layout";
import { createFloatingLayer, positionSubmenu } from "./floating-layer";

const base = {
  placement: "bottom" as const,
  offset: 8,
  closeOnEscape: true,
  closeOnOutsidePress: true,
  closeOnFocusOutside: false,
};

afterEach(() => document.body.replaceChildren());

describe("createFloatingLayer", () => {
  it("dismisses on Escape even without a reference element, and stops listening after destroy", () => {
    const element = document.createElement("div");
    document.body.append(element);
    const onDismiss = vi.fn();
    const layer = createFloatingLayer(element, { ...base, getReference: () => null, onDismiss });
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onDismiss).toHaveBeenCalledWith("escape");
    layer.destroy();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("positions the element next to its reference", async () => {
    const reference = document.createElement("button");
    const element = document.createElement("div");
    document.body.append(reference, element);
    const layer = createFloatingLayer(element, {
      ...base,
      getReference: () => reference,
      onDismiss: vi.fn(),
    });
    await vi.waitFor(() => expect(element.dataset.placement).toBeDefined());
    layer.destroy();
  });
});

describe("positionSubmenu", () => {
  it.each([
    ["ltr", "right"],
    ["rtl", "left"],
  ])("opens on the end side in %s text", async (direction, side) => {
    const wrapper = document.createElement("div");
    wrapper.dir = direction;
    wrapper.style.direction = direction;
    const item = document.createElement("div");
    item.setAttribute("data-layout-reference", "");
    item.style.direction = direction;
    const sub = document.createElement("div");
    wrapper.append(item, sub);
    document.body.append(wrapper);
    const restore = mockLayout(
      { left: 400, top: 300, width: 100, height: 30 },
      { left: 0, top: 0, width: 150, height: 100 },
      (element) => element === sub,
    );
    const stop = positionSubmenu(item, sub);
    await vi.waitFor(() => expect(sub.dataset.placement).toContain(side));
    stop();
    restore();
  });
});
