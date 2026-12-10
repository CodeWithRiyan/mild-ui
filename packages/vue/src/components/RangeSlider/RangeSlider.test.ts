import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RangeSlider } from "./index";
import { rangeSliderCases } from "@mild-ui/test-cases/range-slider";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(rangeSliderCases, rendererFor(rangeSliderCases));

const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("RangeSlider", () => {
  it("renders a group of two thumbs and the range between them", async () => {
    render(h(RangeSlider, { "aria-label": "Price", defaultValue: [20, 60] }));
    await settle();
    const root = screen.getByRole("group", { name: "Price" });
    expect(root).toHaveClass("mild-slider", "mild-range-slider");
    expect(root.style.getPropertyValue("--mild-slider-range-start")).toBe("20%");
    expect(root.style.getPropertyValue("--mild-slider-range-end")).toBe("60%");
    const [low, high] = screen.getAllByRole("slider");
    expect(low).toHaveAccessibleName("Minimum");
    expect(high).toHaveAccessibleName("Maximum");
  });

  it("the thumbs never cross, and keep minStepsBetween apart", async () => {
    const onUpdate = vi.fn();
    const onCommit = vi.fn();
    const user = userEvent.setup();
    render(
      h(RangeSlider, {
        "aria-label": "Price",
        defaultValue: [20, 60],
        minStepsBetween: 10,
        "onUpdate:modelValue": onUpdate,
        onCommit,
      }),
    );
    await settle();
    const [low, high] = screen.getAllByRole("slider");
    low.focus();
    await user.keyboard("{End}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith([50, 60]);
    expect(onCommit).toHaveBeenLastCalledWith([50, 60]);
    high.focus();
    await user.keyboard("{Home}");
    await settle();
    expect(high).toHaveAttribute("aria-valuenow", "60");
  });

  it("labels, value text and hidden inputs", async () => {
    const { container } = render(
      h(RangeSlider, {
        "aria-label": "Hours",
        modelValue: [9, 17],
        min: 0,
        max: 24,
        thumbLabels: ["Opens", "Closes"],
        getValueText: (value: number) => `${value}:00`,
        name: "hours",
      }),
    );
    await settle();
    expect(screen.getByRole("slider", { name: "Opens" })).toHaveAttribute("aria-valuetext", "9:00");
    expect(
      [...container.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map((i) => i.value),
    ).toEqual(["9", "17"]);
  });
});
