import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./Slider";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const TRACK_WIDTH = 200;

function mockTrack(container: HTMLElement): HTMLElement {
  const track = container.querySelector<HTMLElement>(".mild-slider__track") as HTMLElement;
  track.getBoundingClientRect = () =>
    ({
      left: 0,
      right: TRACK_WIDTH,
      top: 0,
      bottom: 20,
      width: TRACK_WIDTH,
      height: 20,
    }) as DOMRect;
  return track;
}

function pointer(target: EventTarget, type: string, clientX: number): void {
  fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
}

describe("Slider (driven by @mild-ui/primitives/slider)", () => {
  it("moves to the pressed point and follows a drag", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { container } = render(
      <Slider aria-label="Volume" onValueChange={onValueChange} onValueCommit={onValueCommit} />,
    );
    const track = mockTrack(container);

    pointer(track, "pointerdown", 150);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "75");
    pointer(document, "pointermove", 40);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "20");
    pointer(document, "pointerup", 40);

    expect(onValueChange).toHaveBeenLastCalledWith(20);
    expect(onValueCommit).toHaveBeenCalledWith(20);
    expect(screen.getByRole("slider")).toHaveStyle("--mild-slider-position: 20%");
    expect(container.querySelector(".mild-slider__range")).toHaveStyle("--mild-slider-end: 20%");
  });

  it("follows the controlled value and snaps back when the parent refuses", () => {
    const { rerender } = render(<Slider aria-label="Volume" value={30} onValueChange={vi.fn()} />);
    const thumb = screen.getByRole("slider");

    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(thumb).toHaveAttribute("aria-valuenow", "30");

    rerender(<Slider aria-label="Volume" value={80} onValueChange={vi.fn()} />);
    expect(thumb).toHaveAttribute("aria-valuenow", "80");
  });

  it("speaks the value through getValueText", () => {
    render(
      <Slider aria-label="Volume" defaultValue={20} getValueText={(value) => `${value} percent`} />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "20 percent");
  });

  it("is named by aria-labelledby", () => {
    render(
      <>
        <span id="volume-label">Volume</span>
        <Slider aria-labelledby="volume-label" />
      </>,
    );
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });

  it("applies a custom className, forwards the ref and passes other attributes", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Slider ref={ref} aria-label="Volume" className="extra" data-testid="root" />);

    expect(ref.current).toBe(screen.getByTestId("root"));
    expect(ref.current).toHaveClass("mild-slider", "extra");
  });

  it("lays out vertically from the bottom", () => {
    const { container } = render(
      <Slider aria-label="Volume" orientation="vertical" defaultValue={25} />,
    );
    const track = mockTrack(container);
    Object.assign(track, {
      getBoundingClientRect: () => ({ left: 0, top: 0, bottom: 100, width: 10, height: 100 }),
    });

    fireEvent(
      track,
      new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientY: 20 }),
    );

    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "80");
  });
});

itHasNoSeriousAxeViolations("Slider", () => <Slider aria-label="Volume" defaultValue={40} />);
