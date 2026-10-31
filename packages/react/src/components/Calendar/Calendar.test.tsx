import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Calendar } from "./Calendar";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);
const base = { defaultMonth: MARCH_9, today: TODAY };

describe("Calendar", () => {
  it("renders six weeks of seven day buttons", () => {
    render(<Calendar {...base} />);
    expect(within(screen.getByRole("grid")).getAllByRole("button")).toHaveLength(42);
  });

  it("picks a day on click and reports a local date at midnight", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar {...base} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    const picked = onValueChange.mock.calls[0][0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2024, 2, 9]);
    expect(picked.getHours()).toBe(0);
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveAttribute(
      "data-selected",
    );
  });

  it("ignores a disabled day", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar {...base} min={new Date(2024, 2, 10)} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("ignores days rejected by isDateDisabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        {...base}
        isDateDisabled={(date) => date.getDay() === 0 || date.getDay() === 6}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Friday, March 8, 2024" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("pages months with the header buttons", async () => {
    const user = userEvent.setup();
    render(<Calendar {...base} />);
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid", { name: "April 2024" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid", { name: "February 2024" })).toBeInTheDocument();
  });

  it("disables paging past min and max", () => {
    render(<Calendar {...base} min={new Date(2024, 2, 1)} max={new Date(2024, 2, 31)} />);
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("follows a controlled value and snaps back when the parent ignores a pick", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Calendar {...base} value={MARCH_9} />);
    await user.click(screen.getByRole("button", { name: "Monday, March 11, 2024" }));
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveAttribute(
      "data-selected",
    );
    rerender(<Calendar {...base} value={new Date(2024, 2, 20)} />);
    expect(screen.getByRole("button", { name: "Wednesday, March 20, 2024" })).toHaveAttribute(
      "data-selected",
    );
  });

  it("hides the neighbouring months' days when asked", () => {
    render(<Calendar {...base} showOutsideDays={false} />);
    expect(within(screen.getByRole("grid")).getAllByRole("button")).toHaveLength(31);
  });

  it("sets the direction on the root", () => {
    const { container } = render(<Calendar {...base} dir="rtl" />);
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
  });

  it("forwards a ref and passes extra props to the root", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Calendar {...base} ref={ref} data-testid="cal" className="mine" />);
    expect(ref.current).toBe(screen.getByTestId("cal"));
    expect(ref.current).toHaveClass("mild-calendar", "mine");
  });

  it("uses the first day of the locale as the first column", () => {
    render(<Calendar {...base} locale="id-ID" />);
    const firstRow = screen.getByRole("grid").querySelector("tbody tr:first-child");
    expect(firstRow?.querySelector("button")).toHaveAttribute("data-date", "2024-02-26");
  });

  it("honours an explicit firstDayOfWeek over the locale", () => {
    render(<Calendar {...base} locale="en-US" firstDayOfWeek={1} />);
    const firstRow = screen.getByRole("grid").querySelector("tbody tr:first-child");
    expect(firstRow?.querySelector("button")).toHaveAttribute("data-date", "2024-02-26");
  });

  itHasNoSeriousAxeViolations("Calendar", () => <Calendar {...base} defaultValue={MARCH_9} />);
});
