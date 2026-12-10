import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./index";
import { colorPickerCases } from "@mild-ui/test-cases/color-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(colorPickerCases, rendererFor(colorPickerCases));

const area = () => screen.getByRole("slider", { name: "Saturation and brightness" });
const hue = () => screen.getByRole("slider", { name: "Hue" });
const hex = () => screen.getByRole("textbox", { name: "Hex color" }) as HTMLInputElement;
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("ColorPicker", () => {
  it("the hex field: read on Enter or when left; short hex works; anything else is invalid", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container } = render(ColorPicker, {
      props: { defaultValue: "#3366cc", name: "color", "onUpdate:modelValue": onUpdate },
    });
    await settle();
    await user.clear(hex());
    await user.type(hex(), "F80{Enter}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("#ff8800");
    expect(hex()).toHaveValue("#ff8800");
    expect(hue()).toHaveAttribute("aria-valuenow", "32");
    expect(container.querySelector('input[name="color"]')).toHaveValue("#ff8800");
    await user.clear(hex());
    await user.type(hex(), "orange");
    await user.tab();
    await settle();
    expect(hex()).toHaveAttribute("aria-invalid", "true");
    expect(onUpdate).toHaveBeenCalledTimes(1);
    await user.clear(hex());
    await user.type(hex(), "#ff8800");
    await user.tab();
    await settle();
    expect(hex()).not.toHaveAttribute("aria-invalid");
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it("the hue survives black: the area keeps it while the brightness is 0", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container } = render(ColorPicker, {
      props: { defaultValue: "#3366cc", "onUpdate:modelValue": onUpdate },
    });
    await settle();
    area().focus();
    await user.keyboard("{PageDown}".repeat(9));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("#000000");
    await user.keyboard("{PageUp}");
    await settle();
    expect(hue()).toHaveAttribute("aria-valuenow", "220");
    expect(hue()).toHaveAttribute("aria-valuetext", "220 degrees");
    const picker = container.querySelector<HTMLElement>(".mild-color-picker")!;
    expect(picker.style.getPropertyValue("--mild-color-picker-hue")).toBe("hsl(220 100% 50%)");
  });

  it("a press on the area picks the point", async () => {
    const onUpdate = vi.fn();
    render(ColorPicker, { props: { defaultValue: "#ff0000", "onUpdate:modelValue": onUpdate } });
    await settle();
    area().getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    const press = new MouseEvent("pointerdown", { clientX: 50, clientY: 50, bubbles: true });
    Object.defineProperty(press, "pointerId", { value: 1 });
    area().dispatchEvent(press);
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("#804040");
    const thumb = area().querySelector<HTMLElement>(".mild-color-picker__thumb")!;
    expect(thumb.style.left).toBe("50%");
    expect(thumb.style.top).toBe("50%");
  });

  it("controlled: a colour from the parent moves every control", async () => {
    const { rerender } = render(ColorPicker, { props: { modelValue: "#3366cc" } });
    await settle();
    await rerender({ modelValue: "#00ff00" });
    await settle();
    expect(hex()).toHaveValue("#00ff00");
    expect(hue()).toHaveAttribute("aria-valuenow", "120");
    expect(area()).toHaveAttribute("aria-valuetext", "Saturation 100%, Brightness 100%");
    await rerender({ modelValue: "nope" });
    await settle();
    expect(hue()).toHaveAttribute("aria-valuenow", "120");
    expect(hex()).toHaveValue("nope");
  });

  it("a label, disabled, class and ui", async () => {
    const { container } = render(ColorPicker, {
      props: {
        label: "Accent",
        disabled: true,
        defaultValue: "zzz",
        ui: { area: "a", thumb: "t", hue: "h", fields: "f", swatch: "s", hex: "x" },
      },
      attrs: { class: "mine" },
    });
    await settle();
    const group = screen.getByRole("group", { name: "Accent" });
    expect(group).toHaveClass("mild-color-picker", "mine");
    expect(area()).toHaveAttribute("aria-disabled", "true");
    expect(area()).toHaveClass("a");
    expect(area().firstElementChild).toHaveClass("t");
    expect(container.querySelector(".mild-color-picker__hue")).toHaveClass("h");
    expect(container.querySelector(".mild-color-picker__fields")).toHaveClass("f");
    expect(container.querySelector(".mild-color-picker__swatch")).toHaveClass("s");
    expect(hex()).toHaveClass("x");
    expect(hex()).toBeDisabled();
  });
});
