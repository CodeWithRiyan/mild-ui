import { h } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { rangeSliderCases } from "@mild-ui/test-cases/range-slider";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { RangeSlider } from "./index";

async function pointer(target: Element | Document, type: string, clientX: number): Promise<void> {
  await fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
}

runComponentCases(rangeSliderCases, (c) => h(RangeSlider, caseProps(c)));

describe("RangeSlider (driven by @mild-ui/primitives/slider)", () => {
  it("drags the closest thumb and reports the pair", async () => {
    const onChange = vi.fn();
    const onCommit = vi.fn();
    const { container } = render(
      h(RangeSlider, { "aria-label": "Price", defaultValue: [10, 90], onChange, onCommit }),
    );
    const track = container.querySelector<HTMLElement>(".mild-slider__track") as HTMLElement;
    track.getBoundingClientRect = () => ({ left: 0, width: 200, height: 20 }) as DOMRect;

    await pointer(track, "pointerdown", 150);
    await pointer(document, "pointermove", 120);
    await pointer(document, "pointerup", 120);

    expect(onChange).toHaveBeenLastCalledWith([10, 60]);
    expect(onCommit).toHaveBeenCalledWith([10, 60]);
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "60");
    expect(container.querySelector(".mild-slider__range")).toHaveStyle(
      "--mild-slider-start: 10%; --mild-slider-end: 60%",
    );
  });

  it("follows the controlled pair", async () => {
    const { rerender } = render(h(RangeSlider, { "aria-label": "Price", modelValue: [10, 20] }));
    await rerender({ modelValue: [30, 40] });

    expect(screen.getByRole("slider", { name: "Minimum" })).toHaveAttribute("aria-valuenow", "30");
    expect(screen.getByRole("slider", { name: "Maximum" })).toHaveAttribute("aria-valuenow", "40");
  });
});

itHasNoSeriousAxeViolations("RangeSlider", () =>
  h(RangeSlider, { "aria-label": "Price", defaultValue: [20, 70] }),
);
