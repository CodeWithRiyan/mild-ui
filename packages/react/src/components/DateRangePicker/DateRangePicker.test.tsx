import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./DateRangePicker";

const start = () => screen.getByRole("textbox", { name: "Start date" }) as HTMLInputElement;
const end = () => screen.getByRole("textbox", { name: "End date" }) as HTMLInputElement;
const cell = (name: string) => screen.getByRole("gridcell", { name });

describe("DateRangePicker", () => {
  it("typed ends: a start after the end clears it, an end before the start is invalid", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <DateRangePicker
        aria-label="Stay"
        defaultValue={{ start: "2025-03-03", end: "2025-03-08" }}
        locale="en-US"
        onValueChange={onValueChange}
        name="stay"
      />,
    );
    await user.clear(end());
    await user.type(end(), "3/10/2025{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2025-03-03", end: "2025-03-10" });

    await user.clear(start());
    await user.type(start(), "3/12/2025");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2025-03-12", end: null });
    expect(end()).toHaveValue("");

    await user.type(end(), "3/11/2025");
    await user.tab();
    expect(end()).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".mild-date-range-picker")).toHaveAttribute("data-invalid");
    expect(onValueChange).toHaveBeenCalledTimes(2);

    await user.clear(end());
    await user.type(end(), "nope{Enter}");
    expect(end()).toHaveAttribute("aria-invalid", "true");
    await user.clear(start());
    await user.type(start(), "3/1/2025{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2025-03-01", end: null });
    await user.clear(start());
    await user.type(start(), "bad{Enter}");
    expect(start()).toHaveAttribute("aria-invalid", "true");

    const hidden = container.querySelectorAll('input[type="hidden"][name="stay"]');
    expect([...hidden].map((input) => (input as HTMLInputElement).value)).toEqual([
      "2025-03-01",
      "",
    ]);
  });

  it("clicks in the calendar: a start, an earlier day starts over, a later day ends it", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DateRangePicker
        aria-label="Stay"
        defaultValue={{ start: "2025-03-10", end: null }}
        locale="en-US"
        onValueChange={onValueChange}
        ui={{ field: "f", trigger: "t", popover: "p", calendar: { cell: "c" } }}
      />,
    );
    expect(start()).toHaveClass("f");
    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    expect(screen.getByRole("dialog")).toHaveClass("mild-date-range-picker__popover", "p");
    await user.click(cell("Wednesday, March 5, 2025"));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2025-03-05", end: null });
    expect(screen.getByRole("dialog")).toBeVisible();
    await user.click(cell("Friday, March 7, 2025"));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: "2025-03-05", end: "2025-03-07" });
    expect(screen.getByRole("dialog", { hidden: true })).not.toBeVisible();
    expect(end()).toHaveValue("3/7/2025");

    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    const middle = cell("Thursday, March 6, 2025");
    expect(middle).toHaveAttribute("aria-selected", "true");
    expect(cell("Wednesday, March 5, 2025")).toHaveAttribute("data-range-start");
    expect(cell("Friday, March 7, 2025")).toHaveAttribute("data-range-end");
    expect(middle).toHaveClass("c");
  });

  it("disabled: the fields and the button", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DateRangePicker ref={ref} aria-label="Stay" readOnly className="mine" />);
    expect(ref.current).toHaveClass("mild-date-range-picker", "mine");
    expect(start()).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Choose dates" })).toBeDisabled();
  });
});
