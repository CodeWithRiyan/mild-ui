import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

const field = () => screen.getByRole("textbox") as HTMLInputElement;
const button = () => screen.getByRole("button", { name: "Choose date" });
const cell = (name: string) => screen.getByRole("gridcell", { name });

describe("DatePicker", () => {
  it("reads a typed date in the locale's order when the field is left or on Enter", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<DatePicker aria-label="Due" locale="id-ID" onValueChange={onValueChange} />);
    expect(field()).toHaveAttribute("placeholder", "dd/mm/yyyy");
    await user.type(field(), "31-01-2025");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith("2025-01-31");
    expect(field()).toHaveValue("31/1/2025");

    await user.clear(field());
    await user.type(field(), "2025-02-03{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2025-02-03");
    expect(field()).toHaveValue("3/2/2025");

    await user.clear(field());
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it("a text that is not an available date is invalid and keeps the value", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <DatePicker
        aria-label="Due"
        defaultValue="2025-01-15"
        max="2025-12-31"
        locale="en-US"
        onValueChange={onValueChange}
        name="due"
      />,
    );
    await user.clear(field());
    await user.type(field(), "2/30/2025");
    await user.tab();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".mild-date-picker")).toHaveAttribute("data-invalid");
    await user.clear(field());
    await user.type(field(), "1/1/2026{Enter}");
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(container.querySelector('input[type="hidden"]')).toHaveValue("2025-01-15");
    await user.clear(field());
    await user.type(field(), "1/15/2025");
    await user.tab();
    expect(field()).not.toHaveAttribute("aria-invalid");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("a click on a day picks it and closes; a value from the parent rewrites the text", async () => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <DatePicker
        aria-label="Due"
        value="2025-01-15"
        locale="en-US"
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
      />,
    );
    await user.click(button());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(cell("Wednesday, January 15, 2025")).toHaveFocus();
    await user.click(cell("Friday, January 24, 2025"));
    expect(onValueChange).toHaveBeenLastCalledWith("2025-01-24");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(button()).toHaveFocus();
    rerender(
      <DatePicker
        aria-label="Due"
        value="2025-01-24"
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    expect(field()).toHaveValue("1/24/2025");
    rerender(<DatePicker aria-label="Due" value={null} locale="en-US" />);
    expect(field()).toHaveValue("");
  });

  it("reopening starts on the value's month again; picking the same day changes nothing", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DatePicker
        aria-label="Due"
        defaultValue="2025-01-15"
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    await user.click(button());
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName("February 2025");
    await user.keyboard("{Escape}");
    await user.click(button());
    expect(screen.getByRole("grid")).toHaveAccessibleName("January 2025");
    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue("1/15/2025");
  });

  it("disabled and read-only fields cannot open the calendar", () => {
    const { rerender } = render(<DatePicker aria-label="Due" disabled />);
    expect(button()).toBeDisabled();
    rerender(<DatePicker aria-label="Due" readOnly />);
    expect(button()).toBeDisabled();
    expect(field()).toHaveAttribute("readonly");
  });

  it("forwards its ref, handlers, className and ui; a placeholder can be given", async () => {
    const ref = React.createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const onKeyDown = vi.fn();
    const user = userEvent.setup();
    render(
      <DatePicker
        ref={ref}
        aria-label="Due"
        placeholder="When?"
        className="mine"
        defaultOpen
        onChange={onChange}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        buttonLabel="Open calendar"
        ui={{ root: "r", trigger: "t", popover: "p", calendar: { grid: "g" } }}
      />,
    );
    await act(async () => {});
    expect(ref.current).toBe(field());
    expect(field()).toHaveClass("mild-date-picker__field", "mine");
    expect(field()).toHaveAttribute("placeholder", "When?");
    expect(field().parentElement).toHaveClass("r");
    expect(screen.getByRole("button", { name: "Open calendar" })).toHaveClass("t");
    expect(screen.getByRole("dialog")).toHaveClass("mild-date-picker__popover", "p");
    expect(screen.getByRole("grid")).toHaveClass("g");
    await user.keyboard("{Escape}");
    await user.type(field(), "x");
    await user.tab();
    expect(onChange).toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
  });
});
