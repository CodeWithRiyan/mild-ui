import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { assignRef, getElementRef } from "./refs";

describe("refs", () => {
  it("assigns callback refs, object refs, and ignores a missing ref", () => {
    const callback = vi.fn();
    const object = React.createRef<string>();
    assignRef(callback, "a");
    assignRef(object, "b");
    assignRef(null, "c");
    assignRef(undefined, "d");
    expect(callback).toHaveBeenCalledWith("a");
    expect(object.current).toBe("b");
  });

  it("reads the element ref where the running React major keeps it", () => {
    const ref = React.createRef<HTMLDivElement>();
    expect(getElementRef(<div ref={ref} />)).toBe(ref);
    expect(getElementRef(<div />)).toBeNull();
  });

  it("reads `props.ref` on React 19 and `element.ref` before", () => {
    const ref = React.createRef<HTMLDivElement>();
    const react19 = { props: { ref }, ref: null } as unknown as React.ReactElement;
    const react18 = { props: {}, ref } as unknown as React.ReactElement;
    const none = { props: {} } as unknown as React.ReactElement;

    expect(getElementRef(react19, "19.2.0")).toBe(ref);
    expect(getElementRef(none, "19.2.0")).toBeNull();
    expect(getElementRef(react18, "18.3.1")).toBe(ref);
    expect(getElementRef(none, "18.3.1")).toBeNull();
  });
});
