import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { DateRangePicker } from "./DateRangePicker";

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;
const day = (name: string) => screen.getByRole("button", { name });

describe("DateRangePicker", () => {
  it("needs two picks: the first keeps the popup open, the second reports the range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(day("Friday, March 15, 2024"));
    const range = onValueChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([9, 15]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveTextContent("March 9, 2024 – March 15, 2024");
  });

  it("swaps the ends when the second pick is earlier", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(day("Friday, March 15, 2024"));
    await user.click(day("Saturday, March 9, 2024"));
    const range = onValueChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([9, 15]);
  });

  it("paints the days between the first pick and the pointer", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker {...base} />);
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    await user.hover(day("Tuesday, March 12, 2024"));
    expect(day("Monday, March 11, 2024")).toHaveAttribute("data-in-range");
    expect(day("Wednesday, March 13, 2024")).not.toHaveAttribute("data-in-range");
  });

  it("drops a half-picked range when the popup is dismissed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    await user.keyboard("{Escape}");
    await user.click(trigger());
    expect(day("Saturday, March 9, 2024")).not.toHaveAttribute("data-selected");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("clears to an empty range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        {...base}
        clearable
        defaultValue={{ start: MARCH_9, end: new Date(2024, 2, 15) }}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledWith({ start: null, end: null });
    expect(trigger()).toHaveTextContent("Select a date range");
  });

  it("follows a controlled value", () => {
    const { rerender } = render(
      <DateRangePicker {...base} value={{ start: MARCH_9, end: new Date(2024, 2, 15) }} />,
    );
    expect(trigger()).toHaveTextContent("March 9, 2024");
    rerender(<DateRangePicker {...base} value={{ start: null, end: null }} />);
    expect(trigger()).toHaveTextContent("Select a date range");
  });

  it("forwards a ref", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DateRangePicker ref={ref} />);
    expect(ref.current).toHaveClass("mild-date-picker");
  });

  itHasNoSeriousAxeViolations("DateRangePicker open", () => (
    <DateRangePicker
      {...base}
      aria-label="Stay"
      defaultOpen
      defaultValue={{ start: MARCH_9, end: new Date(2024, 2, 15) }}
    />
  ));
});
