import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./Calendar";

const cell = (name: string) => screen.getByRole("gridcell", { name });
const grid = () => screen.getByRole("grid");

afterEach(() => {
  vi.useRealTimers();
});

describe("Calendar", () => {
  it("a click picks a day; the value is an ISO date", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<Calendar defaultValue="2025-01-15" locale="en-US" onValueChange={onValueChange} />);
    await user.click(cell("Monday, January 20, 2025"));
    expect(onValueChange).toHaveBeenLastCalledWith("2025-01-20");
    expect(cell("Monday, January 20, 2025")).toHaveAttribute("aria-selected", "true");
    expect(cell("Monday, January 20, 2025")).toHaveAttribute("tabindex", "0");
    expect(cell("Wednesday, January 15, 2025")).not.toHaveAttribute("aria-selected");
  });

  it("controlled: the value comes from the parent, a new one shows its month", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <Calendar value="2025-01-15" locale="en-US" onValueChange={onValueChange} />,
    );
    await user.click(cell("Monday, January 20, 2025"));
    expect(onValueChange).toHaveBeenCalledWith("2025-01-20");
    // The parent kept its value.
    expect(cell("Wednesday, January 15, 2025")).toHaveAttribute("aria-selected", "true");
    rerender(<Calendar value="2025-06-01" locale="en-US" onValueChange={onValueChange} />);
    expect(grid()).toHaveAccessibleName("June 2025");
    expect(cell("Sunday, June 1, 2025")).toHaveAttribute("tabindex", "0");
    rerender(<Calendar value={null} defaultMonth="2024-03-10" locale="en-US" />);
    expect(grid()).toHaveAccessibleName("March 2024");
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull();
  });

  it("the month buttons move a month and report it; min and max stop them", async () => {
    const onMonthChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Calendar
        defaultValue="2025-01-31"
        min="2024-12-15"
        max="2025-02-10"
        locale="en-US"
        onMonthChange={onMonthChange}
      />,
    );
    const previous = screen.getByRole("button", { name: "Previous month" });
    const next = screen.getByRole("button", { name: "Next month" });
    await user.click(next);
    // January 31 + a month is clamped to the end of February, then to max.
    expect(grid()).toHaveAccessibleName("February 2025");
    expect(onMonthChange).toHaveBeenLastCalledWith("2025-02");
    expect(cell("Monday, February 10, 2025")).toHaveAttribute("tabindex", "0");
    expect(next).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    expect(grid()).toHaveAccessibleName("February 2025");
    await user.click(previous);
    await user.click(previous);
    expect(grid()).toHaveAccessibleName("December 2024");
    expect(onMonthChange).toHaveBeenLastCalledWith("2024-12");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    await user.click(previous);
    expect(grid()).toHaveAccessibleName("December 2024");
  });

  it("isDateDisabled days can be focused but not picked", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
    render(
      <Calendar
        defaultValue="2025-01-15"
        isDateDisabled={weekend}
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    const saturday = cell("Saturday, January 18, 2025");
    expect(saturday).toHaveAttribute("aria-disabled", "true");
    await user.click(saturday);
    act(() => saturday.focus());
    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("marks today in its time zone once running in the browser", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // 2025-03-10 23:30 UTC: already March 11 in Jakarta, still March 10 in New York.
    vi.setSystemTime(new Date(Date.UTC(2025, 2, 10, 23, 30)));
    const { unmount } = render(<Calendar timeZone="Asia/Jakarta" locale="en-US" />);
    expect(grid()).toHaveAccessibleName("March 2025");
    expect(cell("Tuesday, March 11, 2025")).toHaveAttribute("aria-current", "date");
    expect(cell("Tuesday, March 11, 2025")).toHaveAttribute("tabindex", "0");
    unmount();
    render(<Calendar timeZone="America/New_York" locale="en-US" />);
    expect(cell("Monday, March 10, 2025")).toHaveAttribute("aria-current", "date");
  });

  it("server markup: the grid, no today mark (the reader's zone is not known yet)", () => {
    const html = renderToString(<Calendar defaultValue="2025-01-15" locale="en-US" />);
    expect(html).toContain('role="grid"');
    expect(html).toContain('data-date="2025-01-15"');
    expect(html).not.toContain("aria-current");
  });

  it("forwards its ref, className, ui and other props", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Calendar
        ref={ref}
        defaultValue="2025-01-15"
        className="mine"
        data-testid="calendar"
        ui={{ header: "h", title: "t", nav: "n", grid: "g", weekday: "w", cell: "c" }}
      />,
    );
    expect(ref.current).toBe(screen.getByTestId("calendar"));
    expect(ref.current).toHaveClass("mild-calendar", "mine");
    expect(ref.current?.querySelector(".mild-calendar__header")).toHaveClass("h");
    expect(ref.current?.querySelector(".mild-calendar__title")).toHaveClass("t");
    expect(screen.getByRole("button", { name: "Next month" })).toHaveClass("n");
    expect(grid()).toHaveClass("g");
    expect(screen.getAllByRole("columnheader")[0]).toHaveClass("w");
    expect(ref.current?.querySelector("[data-date]")).toHaveClass("c");
    fireEvent.keyDown(ref.current!.querySelector('[data-date="2025-01-15"]')!, { key: "x" });
  });
});
