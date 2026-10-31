import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { assignRef, getElementRef, useTrigger } from "./trigger";

describe("getElementRef", () => {
  it("reads the ref from props in React 19 and from the element before", () => {
    const ref = React.createRef<HTMLButtonElement>();
    const viaProps = { props: { ref } } as unknown as React.ReactElement;
    const viaElement = { props: {}, ref } as unknown as React.ReactElement;
    expect(getElementRef(viaProps, "19.0.0")).toBe(ref);
    expect(getElementRef(viaElement, "18.3.1")).toBe(ref);
    expect(getElementRef({ props: {} } as React.ReactElement, "19.1.0")).toBeNull();
    expect(getElementRef({ props: {} } as React.ReactElement, "18.0.0")).toBeNull();
  });
});

describe("assignRef", () => {
  it("calls function refs, sets object refs, and ignores a missing ref", () => {
    const callback = vi.fn();
    const object: React.MutableRefObject<number | null> = { current: null };
    assignRef(callback, 1);
    assignRef(object, 2);
    assignRef(null, 3);
    assignRef(undefined, 4);
    expect(callback).toHaveBeenCalledWith(1);
    expect(object.current).toBe(2);
  });
});

function Harness({ child, onAttach }: { child: React.ReactElement; onAttach?: () => void }) {
  const { node, element } = useTrigger(
    child,
    { "data-extra": "yes", onClick: () => onAttach?.() },
    () => undefined,
  );
  return (
    <>
      {node}
      <output>{element.current ? "attached" : "detached"}</output>
    </>
  );
}

describe("useTrigger", () => {
  it("adds props and keeps the child's own ref", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Harness child={<button ref={ref}>Go</button>} />);
    expect(screen.getByRole("button")).toHaveAttribute("data-extra", "yes");
    expect(ref.current).toBe(screen.getByRole("button"));
  });

  it("runs the child's handler first and skips ours after preventDefault", () => {
    const calls: string[] = [];
    const onAttach = () => calls.push("ours");
    render(
      <Harness
        onAttach={onAttach}
        child={<button onClick={(event) => (calls.push("own"), event.preventDefault())}>Go</button>}
      />,
    );
    screen.getByRole("button").click();
    expect(calls).toEqual(["own"]);
  });

  it("runs both handlers when the child does not prevent default", () => {
    const calls: string[] = [];
    render(
      <Harness
        onAttach={() => calls.push("ours")}
        child={<button onClick={() => calls.push("own")}>Go</button>}
      />,
    );
    screen.getByRole("button").click();
    expect(calls).toEqual(["own", "ours"]);
  });
});
