import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RangeSlider } from "./RangeSlider";

describe("RangeSlider", () => {
  it("renders a group of two thumbs and the range between them", () => {
    const { container } = render(<RangeSlider aria-label="Price" defaultValue={[20, 60]} />);
    const root = screen.getByRole("group", { name: "Price" });
    expect(root).toHaveClass("mild-slider", "mild-range-slider");
    expect(root.style.getPropertyValue("--mild-slider-range-start")).toBe("20%");
    expect(root.style.getPropertyValue("--mild-slider-range-end")).toBe("60%");
    const [low, high] = screen.getAllByRole("slider");
    expect(low).toHaveAccessibleName("Minimum");
    expect(high).toHaveAccessibleName("Maximum");
    expect(container.querySelectorAll(".mild-slider__thumb")).toHaveLength(2);
  });

  it("the thumbs never cross, and keep minStepsBetween apart", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const user = userEvent.setup();
    render(
      <RangeSlider
        aria-label="Price"
        defaultValue={[20, 60]}
        minStepsBetween={10}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const [low, high] = screen.getAllByRole("slider");
    act(() => low.focus());
    await user.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith([50, 60]);
    expect(onValueCommit).toHaveBeenLastCalledWith([50, 60]);
    act(() => high.focus());
    await user.keyboard("{Home}");
    expect(high).toHaveAttribute("aria-valuenow", "60");
    await user.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith([50, 100]);
  });

  it("is controlled by `value`; labels, value text and hidden inputs", () => {
    const { container, rerender } = render(
      <RangeSlider
        aria-label="Hours"
        value={[9, 17]}
        min={0}
        max={24}
        thumbLabels={["Opens", "Closes"]}
        getValueText={(value) => `${value}:00`}
        name="hours"
      />,
    );
    expect(screen.getByRole("slider", { name: "Opens" })).toHaveAttribute("aria-valuetext", "9:00");
    expect(
      [...container.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map((i) => i.value),
    ).toEqual(["9", "17"]);
    rerender(<RangeSlider aria-label="Hours" value={[8, 18]} min={0} max={24} />);
    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", "8");
  });
});
