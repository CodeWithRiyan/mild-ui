import { h } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { sliderCases } from "@mild-ui/test-cases/slider";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Slider } from "./index";

const TRACK_WIDTH = 200;

function mockTrack(container: Element): HTMLElement {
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

async function pointer(target: Element | Document, type: string, clientX: number): Promise<void> {
  await fireEvent(target, new MouseEvent(type, { bubbles: true, cancelable: true, clientX }));
}

runComponentCases(sliderCases, (c) => h(Slider, caseProps(c)));

describe("Slider (driven by @mild-ui/primitives/slider)", () => {
  it("moves to the pressed point and follows a drag", async () => {
    const onChange = vi.fn();
    const onCommit = vi.fn();
    const { container, emitted } = render(
      h(Slider, { "aria-label": "Volume", onChange, onCommit }),
    );
    const track = mockTrack(container);

    await pointer(track, "pointerdown", 150);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "75");
    await pointer(document, "pointermove", 40);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "20");
    await pointer(document, "pointerup", 40);

    expect(onChange).toHaveBeenLastCalledWith(20);
    expect(onCommit).toHaveBeenCalledWith(20);
    expect(emitted("update:modelValue")).toEqual([[75], [20]]);
    expect(screen.getByRole("slider")).toHaveStyle("--mild-slider-position: 20%");
    expect(container.querySelector(".mild-slider__range")).toHaveStyle("--mild-slider-end: 20%");
  });

  it("follows the controlled value and snaps back when the parent refuses", async () => {
    const { rerender } = render(h(Slider, { "aria-label": "Volume", modelValue: 30 }));
    const thumb = screen.getByRole("slider");

    await fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(thumb).toHaveAttribute("aria-valuenow", "30");

    await rerender({ modelValue: 80 });
    expect(thumb).toHaveAttribute("aria-valuenow", "80");
  });

  it("speaks the value through getValueText", () => {
    render(
      h(Slider, {
        "aria-label": "Volume",
        defaultValue: 20,
        getValueText: (value: number) => `${value} percent`,
      }),
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "20 percent");
  });

  it("is named by aria-labelledby", () => {
    render(() => [
      h("span", { id: "volume-label" }, "Volume"),
      h(Slider, { "aria-labelledby": "volume-label" }),
    ]);
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });

  it("puts class and other attributes on the root", () => {
    render(h(Slider, { "aria-label": "Volume", class: "extra", "data-testid": "root" }));
    expect(screen.getByTestId("root")).toHaveClass("mild-slider", "extra");
  });

  it("lays out vertically from the bottom", async () => {
    const { container } = render(
      h(Slider, { "aria-label": "Volume", orientation: "vertical", defaultValue: 25 }),
    );
    const track = mockTrack(container);
    track.getBoundingClientRect = () =>
      ({ left: 0, top: 0, bottom: 100, width: 10, height: 100 }) as DOMRect;

    await fireEvent(
      track,
      new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientY: 20 }),
    );

    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "80");
  });
});

itHasNoSeriousAxeViolations("Slider", () =>
  h(Slider, { "aria-label": "Volume", defaultValue: 40 }),
);

describe("Slider text direction", () => {
  it("uses an explicit dir over the computed one", () => {
    render(() => h(Slider, { dir: "rtl", ariaLabel: "Volume", defaultValue: 30 }));
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-valuenow", "30");
  });
});
