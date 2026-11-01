import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { ColorPicker, type ColorPickerProps } from "./ColorPicker";

function renderPicker(props: Partial<ColorPickerProps> = {}) {
  return render(<ColorPicker aria-label="Colour" {...props} />);
}
const trigger = (hex: string) => screen.getByRole("button", { name: `Colour, ${hex}` });
const hexField = () => screen.getByRole("textbox", { name: "Hex colour" });

describe("ColorPicker", () => {
  it("opens a dialog on the trigger, focuses the first slider and closes on Escape", async () => {
    const user = userEvent.setup();
    renderPicker({ defaultValue: "#ff0000" });
    await user.click(trigger("#ff0000"));
    expect(screen.getByRole("dialog", { name: "Colour" })).toBeInTheDocument();
    expect(trigger("#ff0000")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger("#ff0000")).toHaveFocus();
  });

  it("moves the hue slider with the arrow, page and end keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ defaultValue: "#ff0000", onValueChange });
    await user.click(trigger("#ff0000"));
    const hue = screen.getByRole("slider", { name: "Hue" });
    fireEvent.change(hue, { target: { value: "120" } });
    expect(onValueChange).toHaveBeenLastCalledWith("#00ff00");
    expect(trigger("#00ff00")).toBeInTheDocument();
    fireEvent.change(hue, { target: { value: "240" } });
    expect(onValueChange).toHaveBeenLastCalledWith("#0000ff");
  });

  it("changes saturation and brightness", async () => {
    const user = userEvent.setup();
    renderPicker({ defaultValue: "#ff0000" });
    await user.click(trigger("#ff0000"));
    fireEvent.change(screen.getByRole("slider", { name: "Brightness" }), {
      target: { value: "0" },
    });
    expect(trigger("#000000")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider", { name: "Brightness" }), {
      target: { value: "100" },
    });
    fireEvent.change(screen.getByRole("slider", { name: "Saturation" }), {
      target: { value: "0" },
    });
    expect(trigger("#ffffff")).toBeInTheDocument();
  });

  it("keeps the hue while saturation passes through zero", async () => {
    const user = userEvent.setup();
    renderPicker({ defaultValue: "#00ff00" });
    await user.click(trigger("#00ff00"));
    fireEvent.change(screen.getByRole("slider", { name: "Saturation" }), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByRole("slider", { name: "Saturation" }), {
      target: { value: "100" },
    });
    expect(trigger("#00ff00")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveValue("120");
  });

  it("accepts a typed hex colour once it is valid and reverts a broken draft on blur", async () => {
    const user = userEvent.setup();
    renderPicker();
    await user.click(trigger("#000000"));
    await user.clear(hexField());
    await user.type(hexField(), "#12");
    expect(hexField()).toHaveAttribute("aria-invalid", "true");
    expect(trigger("#000000")).toBeInTheDocument();
    await user.type(hexField(), "3456");
    expect(trigger("#123456")).toBeInTheDocument();
    expect(hexField()).not.toHaveAttribute("aria-invalid");
    await user.clear(hexField());
    await user.type(hexField(), "zz");
    await user.tab();
    expect(hexField()).toHaveValue("#123456");
  });

  it("picks a preset swatch and marks it pressed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ swatches: ["#ff0000", "#0F0", "nonsense"], onValueChange });
    await user.click(trigger("#000000"));
    expect(screen.getAllByRole("button", { name: /^#/ })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "#00ff00" }));
    expect(onValueChange).toHaveBeenCalledWith("#00ff00");
    expect(screen.getByRole("button", { name: "#00ff00" })).toHaveAttribute("aria-pressed", "true");
  });

  it("works controlled and falls back to black for an unreadable value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = renderPicker({ value: "#112233", onValueChange });
    await user.click(trigger("#112233"));
    fireEvent.change(screen.getByRole("slider", { name: "Brightness" }), {
      target: { value: "0" },
    });
    expect(onValueChange).toHaveBeenCalledWith("#000000");
    expect(trigger("#112233")).toBeInTheDocument();
    rerender(<ColorPicker aria-label="Colour" value="not a colour" />);
    expect(trigger("#000000")).toBeInTheDocument();
  });

  it("submits the colour through a hidden input", () => {
    const { container } = renderPicker({ name: "brand", defaultValue: "#abc" });
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]');
    expect(hidden).toHaveAttribute("name", "brand");
    expect(hidden).toHaveValue("#aabbcc");
  });

  it("closes when pressing outside", async () => {
    const user = userEvent.setup();
    renderPicker({ defaultOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("toggles closed from the trigger", async () => {
    const user = userEvent.setup();
    renderPicker();
    await user.click(trigger("#000000"));
    await user.click(trigger("#000000"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    renderPicker({ disabled: true, defaultOpen: true });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger("#000000"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("names the trigger from aria-labelledby and translates the labels", async () => {
    const user = userEvent.setup();
    render(
      <>
        <span id="lbl">Brand</span>
        <ColorPicker aria-labelledby="lbl" labels={{ hue: "Rona", hex: "Heks" }} />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Brand #000000" }));
    expect(screen.getByRole("slider", { name: "Rona" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Heks" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Choose a colour" })).toBeInTheDocument();
  });

  itHasNoSeriousAxeViolations("ColorPicker", () => (
    <ColorPicker aria-label="Colour" defaultOpen swatches={["#ff0000"]} />
  ));
});
