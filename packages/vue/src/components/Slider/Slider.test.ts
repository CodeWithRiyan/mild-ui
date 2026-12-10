import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./index";
import { sliderCases } from "@mild-ui/test-cases/slider";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(sliderCases, rendererFor(sliderCases));

const thumb = () => screen.getByRole("slider");
const settle = async () => {
  await nextTick();
  await nextTick();
};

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
  it("renders the track, the range and a thumb at its position", async () => {
    const { container } = render(
      h(Slider, { "aria-label": "Volume", defaultValue: 25, class: "x" }),
    );
    await settle();
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("mild-slider", "mild-slider--md", "x");
    expect(root.style.getPropertyValue("--mild-slider-range-end")).toBe("25%");
    expect(thumb().style.getPropertyValue("--mild-slider-thumb-position")).toBe("25%");
    expect(thumb()).toHaveAccessibleName("Volume");
    expect(root).not.toHaveAttribute("aria-label");
  });

  it("keys change the value, and the position follows", async () => {
    const onUpdate = vi.fn();
    const onCommit = vi.fn();
    const user = userEvent.setup();
    render(
      h(Slider, {
        "aria-label": "Volume",
        defaultValue: 10,
        step: 5,
        "onUpdate:modelValue": onUpdate,
        onCommit,
      }),
    );
    await settle();
    thumb().focus();
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(15);
    expect(onCommit).toHaveBeenLastCalledWith(15);
    expect(thumb()).toHaveAttribute("aria-valuenow", "15");
    expect(thumb().style.getPropertyValue("--mild-slider-thumb-position")).toBe("15%");
  });

  it("a press on the track moves the thumb there", async () => {
    const onUpdate = vi.fn();
    const { container } = render(
      h(Slider, { "aria-label": "Volume", "onUpdate:modelValue": onUpdate }),
    );
    await settle();
    const root = container.firstElementChild as HTMLElement;
    fakeTrack(root);
    root.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 100 }),
    );
    expect(onUpdate).toHaveBeenLastCalledWith(50);
    expect(thumb()).toHaveFocus();
    root.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));
  });

  it("follows v-model; a parent that ignores the change keeps it", async () => {
    const value = ref(40);
    const user = userEvent.setup();
    render(
      defineComponent({
        setup: () => () => h(Slider, { "aria-label": "Volume", modelValue: value.value }),
      }),
    );
    await settle();
    thumb().focus();
    await user.keyboard("{ArrowRight}");
    await settle();
    expect(thumb()).toHaveAttribute("aria-valuenow", "40");
    value.value = 70;
    await settle();
    expect(thumb()).toHaveAttribute("aria-valuenow", "70");
  });

  it("shows the value text, submits through a hidden input, and goes vertical", async () => {
    const { container } = render(
      h(Slider, {
        "aria-label": "Temperature",
        defaultValue: 21,
        min: 10,
        max: 30,
        getValueText: (value: number) => `${value} °C`,
        showValue: true,
        name: "temperature",
        orientation: "vertical",
        size: "sm",
      }),
    );
    await settle();
    expect(thumb()).toHaveAttribute("aria-valuetext", "21 °C");
    expect(container.querySelector(".mild-slider__value")).toHaveTextContent("21 °C");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("21");
    expect(thumb()).toHaveAttribute("aria-orientation", "vertical");
  });

  it("a disabled slider is out of the tab order and ignores keys", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(h(Slider, { "aria-label": "Volume", disabled: true, "onUpdate:modelValue": onUpdate }));
    await settle();
    expect(thumb()).toHaveAttribute("tabindex", "-1");
    thumb().focus();
    await user.keyboard("{ArrowRight}");
    expect(onUpdate).not.toHaveBeenCalled();
  });
});
