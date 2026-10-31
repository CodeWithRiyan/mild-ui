import { h } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { calendarCases } from "@mild-ui/test-cases/calendar";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Calendar } from "./index";

runComponentCases(calendarCases, (c) => h(Calendar, caseProps(c)));

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };

describe("Calendar", () => {
  it("renders six weeks of seven day buttons", () => {
    render(h(Calendar, base));
    expect(within(screen.getByRole("grid")).getAllByRole("button")).toHaveLength(42);
  });

  it("picks a day on click and reports a local date at midnight", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onUpdate = vi.fn();
    render(h(Calendar, { ...base, onChange, "onUpdate:modelValue": onUpdate }));
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    const picked = onChange.mock.calls[0][0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2024, 2, 9]);
    expect(picked.getHours()).toBe(0);
    expect(onUpdate).toHaveBeenCalledWith(picked);
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveAttribute(
      "data-selected",
    );
  });

  it("ignores disabled days, by range and by callback", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      h(Calendar, {
        ...base,
        min: new Date(2024, 2, 10),
        isDateDisabled: (date: Date) => date.getDay() === 0,
        onChange,
      }),
    );
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    await user.click(screen.getByRole("button", { name: "Sunday, March 10, 2024" }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Monday, March 11, 2024" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("pages months with the header buttons", async () => {
    const user = userEvent.setup();
    render(h(Calendar, base));
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid", { name: "April 2024" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid", { name: "February 2024" })).toBeInTheDocument();
  });

  it("disables paging past min and max", () => {
    render(h(Calendar, { ...base, min: new Date(2024, 2, 1), max: new Date(2024, 2, 31) }));
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("follows a controlled value and snaps back when the parent ignores a pick", async () => {
    const user = userEvent.setup();
    const { rerender } = render(h(Calendar, { ...base, modelValue: MARCH_9 }));
    await user.click(screen.getByRole("button", { name: "Monday, March 11, 2024" }));
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveAttribute(
      "data-selected",
    );
    await rerender({ ...base, modelValue: new Date(2024, 2, 20) });
    expect(screen.getByRole("button", { name: "Wednesday, March 20, 2024" })).toHaveAttribute(
      "data-selected",
    );
  });

  it("reacts to a locale change", async () => {
    const { rerender } = render(h(Calendar, base));
    expect(screen.getByRole("grid", { name: "March 2024" })).toBeInTheDocument();
    await rerender({ ...base, locale: "id-ID" });
    expect(screen.getByRole("grid", { name: "Maret 2024" })).toBeInTheDocument();
  });

  it("hides the neighbouring months' days when asked", () => {
    render(h(Calendar, { ...base, showOutsideDays: false }));
    expect(within(screen.getByRole("grid")).getAllByRole("button")).toHaveLength(31);
  });

  it("sets the direction and passes class and attributes to the root", () => {
    const { container } = render(
      h(Calendar, { ...base, dir: "rtl", class: "mine", "data-testid": "cal" }),
    );
    expect(container.firstElementChild).toHaveAttribute("dir", "rtl");
    expect(screen.getByTestId("cal")).toHaveClass("mild-calendar", "mine");
  });

  it("uses an explicit firstDayOfWeek over the locale", () => {
    render(h(Calendar, { ...base, locale: "en-US", firstDayOfWeek: 1 }));
    const firstRow = screen.getByRole("grid").querySelector("tbody tr:first-child");
    expect(firstRow?.querySelector("button")).toHaveAttribute("data-date", "2024-02-26");
  });

  itHasNoSeriousAxeViolations("Calendar", () => h(Calendar, { ...base, defaultValue: MARCH_9 }));
});
