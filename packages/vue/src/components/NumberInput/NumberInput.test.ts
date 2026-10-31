import { h } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { numberInputCases } from "@mild-ui/test-cases/number-input";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { NumberInput } from "./index";

runComponentCases(numberInputCases, (c) => h(NumberInput, caseProps(c)));

describe("NumberInput (driven by @mild-ui/primitives/number-input)", () => {
  it("rejects characters that are not part of a number", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(NumberInput, { "aria-label": "Amount", onChange }));

    await user.type(screen.getByRole("spinbutton"), "1a2b");

    expect(screen.getByRole("spinbutton")).toHaveValue("12");
    expect(onChange).toHaveBeenLastCalledWith(12);
  });

  it("reads en-US text: comma groups, point is the decimal", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(NumberInput, { "aria-label": "Amount", locale: "en-US", onChange }));

    await user.type(screen.getByRole("spinbutton"), "1,234.5");
    await user.tab();

    expect(onChange).toHaveBeenLastCalledWith(1234.5);
    expect(screen.getByRole("spinbutton")).toHaveValue("1,234.5");
  });

  it("reads id-ID text: point groups, comma is the decimal", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(NumberInput, { "aria-label": "Jumlah", locale: "id-ID", onChange }));

    await user.type(screen.getByRole("spinbutton"), "1.234,5");
    await user.tab();

    expect(onChange).toHaveBeenLastCalledWith(1234.5);
    expect(screen.getByRole("spinbutton")).toHaveValue("1.234,5");
  });

  it("keeps a half-typed decimal while typing", async () => {
    const user = userEvent.setup();
    render(h(NumberInput, { "aria-label": "Amount", locale: "id-ID" }));

    await user.type(screen.getByRole("spinbutton"), "3,");

    expect(screen.getByRole("spinbutton")).toHaveValue("3,");
  });

  it("refuses decimals when allowDecimal is false and negatives below a zero minimum", async () => {
    const user = userEvent.setup();
    render(h(NumberInput, { "aria-label": "Count", allowDecimal: false, min: 0 }));

    await user.type(screen.getByRole("spinbutton"), "-1.5");

    expect(screen.getByRole("spinbutton")).toHaveValue("15");
    expect(screen.getByRole("spinbutton")).toHaveAttribute("inputmode", "numeric");
  });

  it("clamps to the bounds and reformats on blur", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { emitted } = render(h(NumberInput, { "aria-label": "Quantity", max: 10, onChange }));

    await user.type(screen.getByRole("spinbutton"), "50");
    await user.tab();

    expect(screen.getByRole("spinbutton")).toHaveValue("10");
    expect(onChange).toHaveBeenLastCalledWith(10);
    expect(emitted("update:modelValue")?.at(-1)).toEqual([10]);
  });

  it("steps with the buttons without stealing focus and stops at the limits", async () => {
    const user = userEvent.setup();
    render(h(NumberInput, { "aria-label": "Quantity", defaultValue: 9, max: 10 }));
    await user.click(screen.getByRole("spinbutton"));

    await user.click(screen.getByRole("button", { name: "Increase" }));

    expect(screen.getByRole("spinbutton")).toHaveValue("10");
    expect(screen.getByRole("spinbutton")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Decrease" }));
    expect(screen.getByRole("spinbutton")).toHaveValue("9");
  });

  it("follows the controlled value and reformats it for a new locale", async () => {
    const { rerender } = render(
      h(NumberInput, { "aria-label": "Amount", modelValue: 1234.5, locale: "en-US" }),
    );
    expect(screen.getByRole("spinbutton")).toHaveValue("1,234.5");

    await rerender({ locale: "id-ID" });
    expect(screen.getByRole("spinbutton")).toHaveValue("1.234,5");

    await rerender({ modelValue: 7 });
    expect(screen.getByRole("spinbutton")).toHaveValue("7");
  });

  it("snaps back when the parent refuses a change", async () => {
    render(h(NumberInput, { "aria-label": "Amount", modelValue: 5 }));

    await fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowUp" });

    expect(screen.getByRole("spinbutton")).toHaveValue("5");
  });

  it("puts class on the wrapper and the name on the field", () => {
    render(h(NumberInput, { "aria-label": "Amount", placeholder: "0", class: "wrap" }));
    const field = screen.getByRole("spinbutton");
    expect(field.parentElement).toHaveClass("wrap", "mild-number-input");
    expect(field).toHaveAttribute("placeholder", "0");
  });
});

itHasNoSeriousAxeViolations("NumberInput", () =>
  h(NumberInput, { "aria-label": "Quantity", defaultValue: 3, min: 0, max: 10 }),
);
