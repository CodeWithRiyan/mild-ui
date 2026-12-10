import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "./NumberInput";

const field = () => screen.getByRole("spinbutton");

describe("NumberInput", () => {
  it("reads what is typed in the locale: 1.500 is fifteen hundred in id-ID", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<NumberInput aria-label="Amount" locale="id-ID" onValueChange={onValueChange} />);
    await user.type(field(), "1.500");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(1500);
    expect(field()).toHaveValue("1.500");
    expect(field()).toHaveAttribute("aria-valuenow", "1500");

    await user.clear(field());
    await user.type(field(), "2,75");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(2.75);
    expect(field()).toHaveValue("2,75");
  });

  it("arrows and the buttons step; the buttons say when a bound is reached", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <NumberInput
        aria-label="Quantity"
        defaultValue={9}
        max={10}
        onValueChange={onValueChange}
        ui={{ root: "r", button: "b" }}
      />,
    );
    act(() => field().focus());
    await user.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    const increase = screen.getByRole("button", { name: "Increase" });
    expect(increase).toHaveAttribute("aria-disabled", "true");
    expect(increase).toHaveClass("b");
    fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(field()).toHaveValue("9");
    expect(increase).not.toHaveAttribute("aria-disabled");
  });

  it("formats with formatOptions and submits the number", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <NumberInput
        aria-label="Price"
        defaultValue={1234.5}
        locale="en-US"
        formatOptions={{ style: "currency", currency: "USD" }}
        name="price"
      />,
    );
    expect(field()).toHaveValue("$1,234.50");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("1234.5");
    await user.clear(field());
    await user.type(field(), "$20");
    await user.tab();
    expect(field()).toHaveValue("$20.00");
    expect(container.querySelector("input[type=hidden]")).toHaveValue("20");
  });

  it("is controlled by `value`; an empty field is null", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <NumberInput aria-label="Quantity" value={3} onValueChange={onValueChange} />,
    );
    await user.clear(field());
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(field()).toHaveValue("3");
    rerender(<NumberInput aria-label="Quantity" value={null} onValueChange={onValueChange} />);
    expect(field()).toHaveValue("");
    expect(field()).not.toHaveAttribute("aria-valuenow");
  });

  it("invalid, disabled, read-only, sizes, and no stepper", () => {
    const { container, rerender } = render(
      <NumberInput aria-label="Quantity" invalid disabled size="lg" />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass("mild-number-input--lg");
    expect(root).toHaveAttribute("data-invalid");
    expect(root).toHaveAttribute("data-disabled");
    expect(field()).toBeDisabled();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    rerender(<NumberInput aria-label="Quantity" readOnly hideStepper />);
    expect(field()).toHaveAttribute("readonly");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("forwards its ref to the input", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<NumberInput aria-label="Quantity" ref={ref} />);
    expect(ref.current).toBe(field());
  });
});
