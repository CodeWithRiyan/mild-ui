import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { dateRangePickerCases } from "@mild-ui/test-cases/date-range-picker";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { DateRangePicker } from "./index";

runComponentCases(dateRangePickerCases, (c) => h(DateRangePicker, caseProps(c)));

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;
const day = (name: string) => screen.getByRole("button", { name });

describe("DateRangePicker", () => {
  it("needs two picks: the first keeps the popup open, the second reports the range", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DateRangePicker, { ...base, onChange }));
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(day("Friday, March 15, 2024"));
    const range = onChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([9, 15]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveTextContent("March 9, 2024 – March 15, 2024");
  });

  it("swaps the ends when the second pick is earlier", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DateRangePicker, { ...base, onChange }));
    await user.click(trigger());
    await user.click(day("Friday, March 15, 2024"));
    await user.click(day("Saturday, March 9, 2024"));
    const range = onChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([9, 15]);
  });

  it("paints the days between the first pick and the pointer", async () => {
    const user = userEvent.setup();
    render(h(DateRangePicker, base));
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    await user.hover(day("Tuesday, March 12, 2024"));
    expect(day("Monday, March 11, 2024")).toHaveAttribute("data-in-range");
    expect(day("Wednesday, March 13, 2024")).not.toHaveAttribute("data-in-range");
  });

  it("drops a half-picked range when the popup is dismissed", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DateRangePicker, { ...base, onChange }));
    await user.click(trigger());
    await user.click(day("Saturday, March 9, 2024"));
    await user.keyboard("{Escape}");
    await user.click(trigger());
    expect(day("Saturday, March 9, 2024")).not.toHaveAttribute("data-selected");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("clears to an empty range", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      h(DateRangePicker, {
        ...base,
        clearable: true,
        defaultValue: { start: MARCH_9, end: new Date(2024, 2, 15) },
        onChange,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith({ start: null, end: null });
    expect(trigger()).toHaveTextContent("Select a date range");
  });

  it("follows a controlled value", async () => {
    const { rerender } = render(
      h(DateRangePicker, { ...base, modelValue: { start: MARCH_9, end: new Date(2024, 2, 15) } }),
    );
    expect(trigger()).toHaveTextContent("March 9, 2024");
    await rerender({ ...base, modelValue: { start: null, end: null } });
    expect(trigger()).toHaveTextContent("Select a date range");
  });

  itHasNoSeriousAxeViolations("DateRangePicker open", () =>
    h(DateRangePicker, {
      ...base,
      ariaLabel: "Stay",
      defaultOpen: true,
      defaultValue: { start: MARCH_9, end: new Date(2024, 2, 15) },
    }),
  );
});
