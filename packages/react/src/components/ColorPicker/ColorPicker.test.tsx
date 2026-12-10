import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./ColorPicker";

const area = () => screen.getByRole("slider", { name: "Saturation and brightness" });
const hue = () => screen.getByRole("slider", { name: "Hue" });
const hex = () => screen.getByRole("textbox", { name: "Hex color" }) as HTMLInputElement;

describe("ColorPicker", () => {
  it("the hex field: read on Enter or when left; short hex works; anything else is invalid", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <ColorPicker defaultValue="#3366cc" onValueChange={onValueChange} name="color" />,
    );
    await user.clear(hex());
    await user.type(hex(), "F80{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#ff8800");
    expect(hex()).toHaveValue("#ff8800");
    expect(hue()).toHaveAttribute("aria-valuenow", "32");
    expect(container.querySelector('input[name="color"]')).toHaveValue("#ff8800");
    await user.clear(hex());
    await user.type(hex(), "orange");
    await user.tab();
    expect(hex()).toHaveAttribute("aria-invalid", "true");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    await user.clear(hex());
    await user.type(hex(), "#ff8800");
    await user.tab();
    expect(hex()).not.toHaveAttribute("aria-invalid");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("the hue survives black: the area keeps it while the brightness is 0", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <ColorPicker defaultValue="#3366cc" onValueChange={onValueChange} />,
    );
    act(() => area().focus());
    await user.keyboard("{PageDown}".repeat(9));
    expect(onValueChange).toHaveBeenLastCalledWith("#000000");
    await user.keyboard("{PageUp}");
    expect(hue()).toHaveAttribute("aria-valuenow", "220");
    expect(hue()).toHaveAttribute("aria-valuetext", "220 degrees");
    const picker = container.firstElementChild as HTMLElement;
    expect(picker.style.getPropertyValue("--mild-color-picker-hue")).toBe("hsl(220 100% 50%)");
  });

  it("a press on the area picks the point", () => {
    const onValueChange = vi.fn();
    render(<ColorPicker defaultValue="#ff0000" onValueChange={onValueChange} />);
    area().getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    const press = new MouseEvent("pointerdown", { clientX: 50, clientY: 50, bubbles: true });
    Object.defineProperty(press, "pointerId", { value: 1 });
    act(() => {
      area().dispatchEvent(press);
    });
    expect(onValueChange).toHaveBeenLastCalledWith("#804040");
    const thumb = area().querySelector<HTMLElement>(".mild-color-picker__thumb")!;
    expect(thumb.style.left).toBe("50%");
    expect(thumb.style.top).toBe("50%");
  });

  it("controlled: a colour from the parent moves every control", () => {
    const { rerender } = render(<ColorPicker value="#3366cc" />);
    rerender(<ColorPicker value="#00ff00" />);
    expect(hex()).toHaveValue("#00ff00");
    expect(hue()).toHaveAttribute("aria-valuenow", "120");
    expect(area()).toHaveAttribute("aria-valuetext", "Saturation 100%, Brightness 100%");
    // Not a colour: the controls stay.
    rerender(<ColorPicker value="nope" />);
    expect(hue()).toHaveAttribute("aria-valuenow", "120");
    expect(hex()).toHaveValue("nope");
  });

  it("a label, disabled, ref, style and ui", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <ColorPicker
        ref={ref}
        label="Accent"
        disabled
        defaultValue="zzz"
        className="mine"
        style={{ width: 200 }}
        ui={{ area: "a", thumb: "t", hue: "h", fields: "f", swatch: "s", hex: "x" }}
      />,
    );
    expect(ref.current).toBe(screen.getByRole("group", { name: "Accent" }));
    expect(ref.current).toHaveClass("mild-color-picker", "mine");
    expect(ref.current?.style.width).toBe("200px");
    expect(area()).toHaveAttribute("aria-disabled", "true");
    expect(area()).toHaveClass("a");
    expect(area().firstElementChild).toHaveClass("t");
    expect(ref.current?.querySelector(".mild-color-picker__hue")).toHaveClass("h");
    expect(ref.current?.querySelector(".mild-color-picker__fields")).toHaveClass("f");
    expect(ref.current?.querySelector(".mild-color-picker__swatch")).toHaveClass("s");
    expect(hex()).toHaveClass("x");
    expect(hex()).toBeDisabled();
  });
});
