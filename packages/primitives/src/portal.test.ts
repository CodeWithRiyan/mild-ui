import { afterEach, describe, expect, it, vi } from "vitest";
import { createDialog } from "./dialog";
import { createOverlayLayer, getOverlayDepth, resolvePortalContainer } from "./portal";

function mount(tag = "div"): HTMLElement {
  const element = document.createElement(tag);
  document.body.appendChild(element);
  return element;
}

function press(key: string, target: EventTarget = document.body): void {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

function pointerDown(target: EventTarget): void {
  target.dispatchEvent(new Event("pointerdown", { bubbles: true, cancelable: true }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("resolvePortalContainer", () => {
  it("defaults to document.body", () => {
    expect(resolvePortalContainer()).toBe(document.body);
    expect(resolvePortalContainer(null)).toBe(document.body);
  });

  it("returns an element target as is", () => {
    const host = mount();
    expect(resolvePortalContainer(host)).toBe(host);
  });

  it("resolves a selector and falls back to body when nothing matches", () => {
    const host = mount();
    host.id = "layer-root";
    expect(resolvePortalContainer("#layer-root")).toBe(host);
    expect(resolvePortalContainer("#missing")).toBe(document.body);
  });

  it("falls back to body for an invalid selector", () => {
    expect(resolvePortalContainer("::not a selector")).toBe(document.body);
  });
});

describe("createOverlayLayer", () => {
  it("dismisses on Escape and reports the reason", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({ element: mount(), onDismiss });
    press("Escape");
    expect(onDismiss).toHaveBeenCalledWith("escape");
    layer.destroy();
  });

  it("ignores Escape when closeOnEscape is false", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({ element: mount(), onDismiss, closeOnEscape: false });
    press("Escape");
    expect(onDismiss).not.toHaveBeenCalled();
    layer.destroy();
  });

  it("ignores keys other than Escape", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({ element: mount(), onDismiss });
    press("Enter");
    expect(onDismiss).not.toHaveBeenCalled();
    layer.destroy();
  });

  it("dismisses on a pointer press outside, not inside", () => {
    const onDismiss = vi.fn();
    const element = mount();
    const inside = document.createElement("button");
    element.appendChild(inside);
    const outside = mount("button");
    const layer = createOverlayLayer({ element, onDismiss });
    pointerDown(inside);
    expect(onDismiss).not.toHaveBeenCalled();
    pointerDown(outside);
    expect(onDismiss).toHaveBeenCalledWith("outside");
    layer.destroy();
  });

  it("does not dismiss on a press inside an ignored element (the trigger)", () => {
    const onDismiss = vi.fn();
    const trigger = mount("button");
    const layer = createOverlayLayer({ element: mount(), onDismiss, ignore: [trigger, null] });
    pointerDown(trigger);
    expect(onDismiss).not.toHaveBeenCalled();
    layer.destroy();
  });

  it("ignores outside presses when closeOnOutsidePress is false", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({
      element: mount(),
      onDismiss,
      closeOnOutsidePress: false,
    });
    pointerDown(mount("button"));
    expect(onDismiss).not.toHaveBeenCalled();
    layer.destroy();
  });

  it("dismisses when focus moves outside, only if asked", () => {
    const onDismiss = vi.fn();
    const outside = mount("button");
    const quiet = createOverlayLayer({ element: mount(), onDismiss });
    outside.focus();
    expect(onDismiss).not.toHaveBeenCalled();
    quiet.destroy();

    const layer = createOverlayLayer({
      element: mount(),
      onDismiss,
      closeOnFocusOutside: true,
    });
    outside.blur();
    outside.focus();
    expect(onDismiss).toHaveBeenCalledWith("focus-outside");
    layer.destroy();
  });

  it("keeps focus inside from dismissing", () => {
    const onDismiss = vi.fn();
    const element = mount();
    const inside = document.createElement("button");
    element.appendChild(inside);
    const layer = createOverlayLayer({ element, onDismiss, closeOnFocusOutside: true });
    inside.focus();
    expect(onDismiss).not.toHaveBeenCalled();
    layer.destroy();
  });

  it("only the topmost layer handles Escape and outside presses", () => {
    const onBottom = vi.fn();
    const onTop = vi.fn();
    const bottom = createOverlayLayer({ element: mount(), onDismiss: onBottom });
    const top = createOverlayLayer({ element: mount(), onDismiss: onTop });
    expect(bottom.isTop()).toBe(false);
    expect(top.isTop()).toBe(true);
    expect(getOverlayDepth()).toBe(2);

    press("Escape");
    pointerDown(mount("button"));
    expect(onTop).toHaveBeenCalledTimes(2);
    expect(onBottom).not.toHaveBeenCalled();

    top.destroy();
    expect(bottom.isTop()).toBe(true);
    press("Escape");
    expect(onBottom).toHaveBeenCalledWith("escape");
    bottom.destroy();
    expect(getOverlayDepth()).toBe(0);
  });

  it("stops handling events after destroy and tolerates a second destroy", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({ element: mount(), onDismiss });
    layer.destroy();
    layer.destroy();
    press("Escape");
    pointerDown(mount("button"));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("stacks with dialogs: a popover over a dialog closes first, then the dialog", () => {
    const onDialogClose = vi.fn();
    const dialogElement = mount();
    dialogElement.innerHTML = '<button id="in-dialog">ok</button>';
    const dialog = createDialog({ element: dialogElement, onClose: onDialogClose });
    const onDismiss = vi.fn();
    const popover = createOverlayLayer({ element: mount(), onDismiss });

    press("Escape");
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onDialogClose).not.toHaveBeenCalled();

    popover.destroy();
    press("Escape");
    expect(onDialogClose).toHaveBeenCalledTimes(1);
    dialog.destroy();
  });

  it("does not dismiss a layer under an open modal dialog", () => {
    const onDismiss = vi.fn();
    const layer = createOverlayLayer({ element: mount(), onDismiss });
    const dialog = createDialog({ element: mount(), onClose: vi.fn() });
    expect(layer.isTop()).toBe(false);
    press("Escape");
    pointerDown(mount("button"));
    expect(onDismiss).not.toHaveBeenCalled();
    dialog.destroy();
    layer.destroy();
  });
});
