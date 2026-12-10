import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./Slider";

const thumb = () => screen.getByRole("slider");

function fakeTrack(element: HTMLElement) {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    left: 0,
    width: 200,
    right: 200,
    top: 0,
    bottom: 20,
    height: 20,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

describe("Slider", () => {
  it("renders the track, the range and a thumb at its position", () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={25} className="x" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("mild-slider", "mild-slider--md", "x");
    expect(root.style.getPropertyValue("--mild-slider-range-start")).toBe("0%");
    expect(root.style.getPropertyValue("--mild-slider-range-end")).toBe("25%");
    expect(thumb().style.getPropertyValue("--mild-slider-thumb-position")).toBe("25%");
    expect(thumb()).toHaveAccessibleName("Volume");
  });

  it("keys change the value, and the position follows", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const user = userEvent.setup();
    render(
      <Slider
        aria-label="Volume"
        defaultValue={10}
        step={5}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    act(() => thumb().focus());
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(15);
    expect(onValueCommit).toHaveBeenLastCalledWith(15);
    expect(thumb()).toHaveAttribute("aria-valuenow", "15");
    expect(thumb().style.getPropertyValue("--mild-slider-thumb-position")).toBe("15%");
    await user.keyboard("{PageUp}");
    expect(thumb()).toHaveAttribute("aria-valuenow", "65");
  });

  it("a press on the track moves the thumb there", () => {
    const onValueChange = vi.fn();
    const { container } = render(<Slider aria-label="Volume" onValueChange={onValueChange} />);
    const root = container.firstElementChild as HTMLElement;
    fakeTrack(root);
    // jsdom has no PointerEvent: a MouseEvent of the pointer type carries the position.
    act(() => {
      root.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 100 }),
      );
    });
    expect(onValueChange).toHaveBeenLastCalledWith(50);
    expect(thumb()).toHaveFocus();
    act(() => {
      root.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));
    });
  });

  it("is controlled by `value`: a parent that ignores the change keeps it", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <Slider aria-label="Volume" value={40} onValueChange={onValueChange} />,
    );
    act(() => thumb().focus());
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(41);
    expect(thumb()).toHaveAttribute("aria-valuenow", "40");
    rerender(<Slider aria-label="Volume" value={70} onValueChange={onValueChange} />);
    expect(thumb()).toHaveAttribute("aria-valuenow", "70");
  });

  it("shows the value text, submits through a hidden input, and goes vertical", () => {
    const { container } = render(
      <Slider
        aria-label="Temperature"
        defaultValue={21}
        min={10}
        max={30}
        getValueText={(value) => `${value} °C`}
        showValue
        name="temperature"
        orientation="vertical"
        size="sm"
      />,
    );
    expect(thumb()).toHaveAttribute("aria-valuetext", "21 °C");
    expect(container.querySelector(".mild-slider__value")).toHaveTextContent("21 °C");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("21");
    expect(container.firstElementChild).toHaveAttribute("data-orientation", "vertical");
    expect(thumb()).toHaveAttribute("aria-orientation", "vertical");
  });

  it("a disabled slider is out of the tab order and ignores keys", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<Slider aria-label="Volume" disabled onValueChange={onValueChange} />);
    expect(thumb()).toHaveAttribute("tabindex", "-1");
    act(() => thumb().focus());
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
