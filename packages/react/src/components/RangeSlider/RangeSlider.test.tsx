import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RangeSlider } from "./RangeSlider";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

function pointer(target: EventTarget, type: string, clientX: number): void {
  fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
}

describe("RangeSlider (driven by @mild-ui/primitives/slider)", () => {
  it("drags the closest thumb and reports the pair", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { container } = render(
      <RangeSlider
        aria-label="Price"
        defaultValue={[10, 90]}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const track = container.querySelector<HTMLElement>(".mild-slider__track") as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, width: 200, height: 20 }) as DOMRect;

    pointer(track, "pointerdown", 150);
    pointer(document, "pointermove", 120);
    pointer(document, "pointerup", 120);

    expect(onValueChange).toHaveBeenLastCalledWith([10, 60]);
    expect(onValueCommit).toHaveBeenCalledWith([10, 60]);
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "60");
    expect(container.querySelector(".mild-slider__range")).toHaveStyle(
      "--mild-slider-start: 10%; --mild-slider-end: 60%",
    );
  });

  it("follows the controlled pair", () => {
    const { rerender } = render(<RangeSlider aria-label="Price" value={[10, 20]} />);
    rerender(<RangeSlider aria-label="Price" value={[30, 40]} />);

    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "40");
  });

  it("forwards the ref to the group", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<RangeSlider ref={ref} aria-label="Price" />);
    expect(ref.current).toBe(screen.getByRole("group", { name: "Price" }));
  });
});

itHasNoSeriousAxeViolations("RangeSlider", () => (
  <RangeSlider aria-label="Price" defaultValue={[20, 70]} />
));
