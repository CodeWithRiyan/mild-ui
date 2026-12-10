import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PinInput } from "./index";
import { pinInputCases } from "@mild-ui/test-cases/pin-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(pinInputCases, rendererFor(pinInputCases));

const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const values = () =>
  boxes()
    .map((box) => box.value)
    .join("");
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("PinInput", () => {
  it("auto-advances as digits are typed, and emits the complete code", async () => {
    const onUpdate = vi.fn();
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(h(PinInput, { "onUpdate:modelValue": onUpdate, onComplete }));
    await settle();
    await user.click(boxes()[0]);
    await user.keyboard("12");
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard("34");
    await settle();
    expect(values()).toBe("1234");
    expect(onUpdate).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(boxes()[3]).toHaveFocus();
  });

  it("pasting a code spreads it over the boxes", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(h(PinInput, { length: 6, onComplete }));
    await settle();
    await user.click(boxes()[2]);
    await user.paste("987 654");
    await settle();
    expect(values()).toBe("987654");
    expect(onComplete).toHaveBeenCalledWith("987654");
    expect(boxes()[5]).toHaveFocus();
  });

  it("a shorter paste fills from the focused box", async () => {
    const user = userEvent.setup();
    render(h(PinInput, { length: 6 }));
    await settle();
    await user.click(boxes()[1]);
    await user.paste("42");
    await settle();
    expect(boxes().map((box) => box.value)).toEqual(["", "4", "2", "", "", ""]);
    expect(boxes()[3]).toHaveFocus();
  });

  it("Backspace on an empty box moves back and clears it; letters are refused", async () => {
    const user = userEvent.setup();
    render(h(PinInput, { defaultValue: "12" }));
    await settle();
    await user.click(boxes()[2]);
    await user.keyboard("a");
    expect(boxes()[2]).toHaveValue("");
    await user.keyboard("{Backspace}");
    await settle();
    expect(boxes()[1]).toHaveFocus();
    expect(values()).toBe("1");
  });

  it("follows v-model, and submits the code", async () => {
    const value = ref("12");
    const { container } = render(
      defineComponent({
        setup: () => () => h(PinInput, { modelValue: value.value, name: "code" }),
      }),
    );
    await settle();
    expect(values()).toBe("12");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("12");
    value.value = "4321";
    await settle();
    expect(values()).toBe("4321");
  });

  it("masks, takes letters, a placeholder, a label, sizes and states", async () => {
    const { container } = render(
      h(PinInput, {
        mask: true,
        type: "alphanumeric",
        placeholder: "○",
        label: "Recovery code",
        size: "sm",
        invalid: true,
        disabled: true,
      }),
    );
    await settle();
    const group = screen.getByRole("group", { name: "Recovery code" });
    expect(group).toHaveClass("mild-pin-input--sm");
    expect(group).toHaveAttribute("data-invalid");
    const fields = container.querySelectorAll<HTMLInputElement>(".mild-pin-input__field");
    expect(fields[0]).toHaveAttribute("type", "password");
    expect(fields[0]).toHaveAttribute("inputmode", "text");
    expect(fields[0]).toHaveAttribute("aria-label", "Character 1 of 4");
    expect(fields[0]).toHaveAttribute("placeholder", "○");
    expect(fields[0]).toBeDisabled();
  });

  it("autoFocus focuses the first empty box", async () => {
    render(h(PinInput, { autoFocus: true, defaultValue: "1" }));
    await settle();
    expect(boxes()[1]).toHaveFocus();
  });
});
