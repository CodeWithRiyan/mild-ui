import { afterEach, describe, expect, it, vi } from "vitest";
import { initialFocusTarget, trapTabKey } from "./calendar";

function mount(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.appendChild(root);
  return root;
}

afterEach(() => {
  document.body.innerHTML = "";
});

function press(key: string, shiftKey = false) {
  return { key, shiftKey, preventDefault: vi.fn() };
}

describe("trapTabKey", () => {
  const html = `
    <button id="first">a</button>
    <button id="skipped" tabindex="-1">b</button>
    <button id="off" disabled>c</button>
    <input id="hidden" type="hidden" />
    <button id="last">d</button>`;

  it("wraps Tab from the last control to the first", () => {
    const root = mount(html);
    root.querySelector<HTMLElement>("#last")?.focus();
    const event = press("Tab");
    expect(trapTabKey(event, root)).toBe(true);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(document.activeElement?.id).toBe("first");
  });

  it("wraps Shift+Tab from the first control to the last", () => {
    const root = mount(html);
    root.querySelector<HTMLElement>("#first")?.focus();
    expect(trapTabKey(press("Tab", true), root)).toBe(true);
    expect(document.activeElement?.id).toBe("last");
  });

  it("lets Tab move on inside the container and ignores other keys", () => {
    const root = mount(html);
    root.querySelector<HTMLElement>("#first")?.focus();
    const event = press("Tab");
    expect(trapTabKey(event, root)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(trapTabKey(press("Enter"), root)).toBe(false);
  });

  it("does nothing when the container has nothing to focus", () => {
    const root = mount("<p>text</p>");
    expect(trapTabKey(press("Tab"), root)).toBe(false);
  });
});

describe("initialFocusTarget", () => {
  it("prefers the roving tab stop of the day grid", () => {
    const root = mount(`
      <button id="nav">prev</button>
      <table role="grid"><tr><td><button id="a" tabindex="-1">1</button></td>
      <td><button id="b" tabindex="0">2</button></td></tr></table>`);
    expect(initialFocusTarget(root)?.id).toBe("b");
  });

  it("falls back to the first tabbable control, or null", () => {
    const root = mount('<button id="only">x</button>');
    expect(initialFocusTarget(root)?.id).toBe("only");
    expect(initialFocusTarget(mount("<p>nothing</p>"))).toBeNull();
  });
});
