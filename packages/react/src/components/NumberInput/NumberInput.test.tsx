import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./NumberInput";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

describe("NumberInput (driven by @mild-ui/primitives/number-input)", () => {
  it("rejects characters that are not part of a number", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Amount" onValueChange={onValueChange} />);

    await user.type(screen.getByRole("spinbutton"), "1a2b");

    expect(screen.getByRole("spinbutton")).toHaveValue("12");
    expect(onValueChange).toHaveBeenLastCalledWith(12);
  });

  it("reads en-US text: comma groups, point is the decimal", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Amount" locale="en-US" onValueChange={onValueChange} />);

    await user.type(screen.getByRole("spinbutton"), "1,234.5");
    await user.tab();

    expect(onValueChange).toHaveBeenLastCalledWith(1234.5);
    expect(screen.getByRole("spinbutton")).toHaveValue("1,234.5");
  });

  it("reads id-ID text: point groups, comma is the decimal", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Jumlah" locale="id-ID" onValueChange={onValueChange} />);

    await user.type(screen.getByRole("spinbutton"), "1.234,5");
    await user.tab();

    expect(onValueChange).toHaveBeenLastCalledWith(1234.5);
    expect(screen.getByRole("spinbutton")).toHaveValue("1.234,5");
  });

  it("keeps a half-typed decimal while typing", async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Amount" locale="id-ID" />);

    await user.type(screen.getByRole("spinbutton"), "3,");

    expect(screen.getByRole("spinbutton")).toHaveValue("3,");
  });

  it("refuses decimals when allowDecimal is false and negatives below a zero minimum", async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Count" allowDecimal={false} min={0} />);

    await user.type(screen.getByRole("spinbutton"), "-1.5");

    expect(screen.getByRole("spinbutton")).toHaveValue("15");
    expect(screen.getByRole("spinbutton")).toHaveAttribute("inputmode", "numeric");
  });

  it("clamps to the bounds and reformats on blur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<NumberInput aria-label="Quantity" max={10} onValueChange={onValueChange} />);

    await user.type(screen.getByRole("spinbutton"), "50");
    await user.tab();

    expect(screen.getByRole("spinbutton")).toHaveValue("10");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
  });

  it("steps with the buttons without stealing focus and stops at the limits", async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Quantity" defaultValue={9} max={10} />);
    await user.click(screen.getByRole("spinbutton"));

    await user.click(screen.getByRole("button", { name: "Increase" }));

    expect(screen.getByRole("spinbutton")).toHaveValue("10");
    expect(screen.getByRole("spinbutton")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Decrease" }));
    expect(screen.getByRole("spinbutton")).toHaveValue("9");
  });

  it("follows the controlled value and reformats it for a new locale", () => {
    const { rerender } = render(
      <NumberInput aria-label="Amount" value={1234.5} locale="en-US" onValueChange={vi.fn()} />,
    );
    expect(screen.getByRole("spinbutton")).toHaveValue("1,234.5");

    rerender(
      <NumberInput aria-label="Amount" value={1234.5} locale="id-ID" onValueChange={vi.fn()} />,
    );
    expect(screen.getByRole("spinbutton")).toHaveValue("1.234,5");

    rerender(<NumberInput aria-label="Amount" value={7} locale="id-ID" onValueChange={vi.fn()} />);
    expect(screen.getByRole("spinbutton")).toHaveValue("7");
  });

  it("snaps back when the parent refuses a change", () => {
    render(<NumberInput aria-label="Amount" value={5} onValueChange={vi.fn()} />);

    fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowUp" });

    expect(screen.getByRole("spinbutton")).toHaveValue("5");
  });

  it("forwards the ref to the field and passes attributes through", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(
      <NumberInput
        ref={ref}
        aria-label="Amount"
        placeholder="0"
        className="field"
        wrapperClassName="wrap"
      />,
    );
    expect(ref.current).toBe(screen.getByRole("spinbutton"));
    expect(ref.current).toHaveClass("field", "mild-input");
    expect(ref.current?.parentElement).toHaveClass("wrap", "mild-number-input");
    expect(ref.current).toHaveAttribute("placeholder", "0");
  });
});

itHasNoSeriousAxeViolations("NumberInput", () => (
  <NumberInput aria-label="Quantity" defaultValue={3} min={0} max={10} />
));
