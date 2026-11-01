import { h, nextTick } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { colorPickerCases } from "@mild-ui/test-cases/color-picker";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { ColorPicker } from "./index";

const picker = (props: Record<string, unknown> = {}) =>
  h(ColorPicker, { "aria-label": "Colour", ...props });
async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => picker(props)));
  await nextTick();
  return view;
}
const trigger = (hex: string) => screen.getByRole("button", { name: `Colour, ${hex}` });
const hexField = () => screen.getByRole("textbox", { name: "Hex colour" });
const slide = (name: string, value: string) =>
  fireEvent.input(screen.getByRole("slider", { name }), { target: { value } });

runComponentCases(colorPickerCases, (c) =>
  h(ColorPicker, { "aria-label": "Colour", ...caseProps(c) }),
);

describe("ColorPicker", () => {
  it("opens a dialog on the trigger, focuses the first slider and closes on Escape", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: "#ff0000" });
    await user.click(trigger("#ff0000"));
    expect(screen.getByRole("dialog", { name: "Colour" })).toBeInTheDocument();
    expect(trigger("#ff0000")).toHaveAttribute("aria-expanded", "true");
    await nextTick();
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger("#ff0000")).toHaveFocus();
  });

  it("changes hue, saturation and brightness", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ defaultValue: "#ff0000", "onUpdate:modelValue": onUpdate });
    await user.click(trigger("#ff0000"));
    await slide("Hue", "120");
    expect(onUpdate).toHaveBeenLastCalledWith("#00ff00");
    expect(trigger("#00ff00")).toBeInTheDocument();
    await slide("Brightness", "0");
    expect(trigger("#000000")).toBeInTheDocument();
    await slide("Brightness", "100");
    await slide("Saturation", "0");
    expect(trigger("#ffffff")).toBeInTheDocument();
  });

  it("keeps the hue while saturation passes through zero", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: "#00ff00" });
    await user.click(trigger("#00ff00"));
    await slide("Saturation", "0");
    await slide("Saturation", "100");
    expect(trigger("#00ff00")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Hue" })).toHaveValue("120");
  });

  it("accepts a typed hex colour once it is valid and reverts a broken draft on blur", async () => {
    const user = userEvent.setup();
    await mount();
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
    const onUpdate = vi.fn();
    await mount({ swatches: ["#ff0000", "#0F0", "nonsense"], "onUpdate:modelValue": onUpdate });
    await user.click(trigger("#000000"));
    expect(screen.getAllByRole("button", { name: /^#/ })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "#00ff00" }));
    expect(onUpdate).toHaveBeenCalledWith("#00ff00");
    expect(screen.getByRole("button", { name: "#00ff00" })).toHaveAttribute("aria-pressed", "true");
  });

  it("works controlled and falls back to black for an unreadable value", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const first = await mount({ modelValue: "#112233", "onUpdate:modelValue": onUpdate });
    await user.click(trigger("#112233"));
    await slide("Brightness", "0");
    expect(onUpdate).toHaveBeenCalledWith("#000000");
    expect(trigger("#112233")).toBeInTheDocument();
    first.unmount();
    await mount({ modelValue: "not a colour" });
    expect(trigger("#000000")).toBeInTheDocument();
  });

  it("submits the colour through a hidden input", async () => {
    const { container } = await mount({ name: "brand", defaultValue: "#abc" });
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]');
    expect(hidden).toHaveAttribute("name", "brand");
    expect(hidden).toHaveValue("#aabbcc");
  });

  it("closes when pressing outside, and toggles closed from the trigger", async () => {
    const user = userEvent.setup();
    await mount({ defaultOpen: true });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger("#000000"));
    await user.click(trigger("#000000"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    await mount({ disabled: true, defaultOpen: true });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger("#000000"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("names the trigger from aria-labelledby and translates the labels", async () => {
    const user = userEvent.setup();
    render(
      asComponent(() => [
        h("span", { id: "lbl" }, "Brand"),
        h(ColorPicker, { "aria-labelledby": "lbl", labels: { hue: "Rona", hex: "Heks" } }),
      ]),
    );
    await nextTick();
    await user.click(screen.getByRole("button", { name: "Brand #000000" }));
    expect(screen.getByRole("slider", { name: "Rona" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Heks" })).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Choose a colour" })).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("ColorPicker", () =>
  picker({ defaultOpen: true, swatches: ["#ff0000"] }),
);
