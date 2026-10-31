import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { pinInputCases } from "@mild-ui/test-cases/pin-input";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { PinInput } from "./index";

const cell = (position: number, length = 4): HTMLInputElement =>
  screen.getByRole("textbox", { name: `Digit ${position} of ${length}` });

runComponentCases(pinInputCases, (c) => h(PinInput, caseProps(c)));

describe("PinInput (driven by @mild-ui/primitives/pin-input)", () => {
  it("spreads a pasted code over the cells and completes", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onChange = vi.fn();
    const { emitted } = render(
      h(PinInput, { "aria-label": "Code", length: 4, onComplete, onChange }),
    );

    await user.click(cell(2));
    await user.paste("1234");

    expect([1, 2, 3, 4].map((position) => cell(position).value)).toEqual(["1", "2", "3", "4"]);
    expect(onChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledWith("1234");
    expect(emitted("update:modelValue")?.at(-1)).toEqual(["1234"]);
  });

  it("takes a code autofilled into one cell, as the OS one-time-code suggestion does", async () => {
    const onComplete = vi.fn();
    render(h(PinInput, { "aria-label": "Code", length: 4, onComplete }));

    const first = cell(1);
    first.value = "5678";
    first.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();

    expect(onComplete).toHaveBeenCalledWith("5678");
    expect(cell(4).value).toBe("8");
  });

  it("follows the controlled code", async () => {
    const user = userEvent.setup();
    const { rerender } = render(h(PinInput, { "aria-label": "Code", length: 4, modelValue: "12" }));
    await user.click(cell(3));
    await user.keyboard("9");
    expect(cell(3).value).toBe("");

    await rerender({ modelValue: "1234" });
    expect(cell(4).value).toBe("4");
  });

  it("rebuilds when the length changes", async () => {
    const { rerender } = render(
      h(PinInput, { "aria-label": "Code", length: 4, defaultValue: "1234" }),
    );
    await rerender({ length: 6 });

    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("names cells through getInputLabel", () => {
    render(
      h(PinInput, {
        "aria-label": "Kode",
        length: 2,
        getInputLabel: (index: number, length: number) => `Angka ${index + 1} dari ${length}`,
      }),
    );
    expect(screen.getByRole("textbox", { name: "Angka 2 dari 2" })).toBeInTheDocument();
  });

  it("puts class and other attributes on the group", () => {
    render(h(PinInput, { "aria-label": "Code", class: "extra", "data-testid": "root" }));
    expect(screen.getByTestId("root")).toHaveClass("mild-pin-input", "extra");
  });
});

itHasNoSeriousAxeViolations("PinInput", () =>
  h(PinInput, { "aria-label": "Verification code", length: 4, defaultValue: "12" }),
);
