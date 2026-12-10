import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./index";
import { dateRangePickerCases } from "@mild-ui/test-cases/date-range-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dateRangePickerCases, rendererFor(dateRangePickerCases));

const start = () => screen.getByRole("textbox", { name: "Start date" }) as HTMLInputElement;
const end = () => screen.getByRole("textbox", { name: "End date" }) as HTMLInputElement;
const cell = (name: string) => screen.getByRole("gridcell", { name });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("DateRangePicker", () => {
  it("typed ends: a start after the end clears it, an end before the start is invalid", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const { container } = render(DateRangePicker, {
      props: {
        defaultValue: { start: "2025-03-03", end: "2025-03-08" },
        locale: "en-US",
        name: "stay",
        "onUpdate:modelValue": onUpdate,
      },
      attrs: { "aria-label": "Stay" },
    });
    await settle();
    await user.clear(end());
    await user.type(end(), "3/10/2025{Enter}");
    expect(onUpdate).toHaveBeenLastCalledWith({ start: "2025-03-03", end: "2025-03-10" });

    await user.clear(start());
    await user.type(start(), "3/12/2025");
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith({ start: "2025-03-12", end: null });
    expect(end()).toHaveValue("");

    await user.type(end(), "3/11/2025");
    await user.tab();
    await settle();
    expect(end()).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".mild-date-range-picker")).toHaveAttribute("data-invalid");
    expect(onUpdate).toHaveBeenCalledTimes(2);

    await user.clear(end());
    await user.type(end(), "nope{Enter}");
    expect(end()).toHaveAttribute("aria-invalid", "true");
    await user.clear(start());
    await user.type(start(), "3/1/2025{Enter}");
    expect(onUpdate).toHaveBeenLastCalledWith({ start: "2025-03-01", end: null });
    await user.clear(start());
    await user.type(start(), "bad{Enter}");
    await settle();
    expect(start()).toHaveAttribute("aria-invalid", "true");

    const hidden = container.querySelectorAll('input[type="hidden"][name="stay"]');
    expect([...hidden].map((input) => (input as HTMLInputElement).value)).toEqual([
      "2025-03-01",
      "",
    ]);
  });

  it("clicks in the calendar: a start, an earlier day starts over, a later day ends it", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(DateRangePicker, {
      props: {
        defaultValue: { start: "2025-03-10", end: null },
        locale: "en-US",
        "onUpdate:modelValue": onUpdate,
        ui: { field: "f", trigger: "t", popover: "p", calendar: { cell: "c" } },
      },
      attrs: { "aria-label": "Stay" },
    });
    await settle();
    expect(start()).toHaveClass("f");
    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    await settle();
    expect(screen.getByRole("dialog")).toHaveClass("mild-date-range-picker__popover", "p");
    await user.click(cell("Wednesday, March 5, 2025"));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith({ start: "2025-03-05", end: null });
    expect(screen.getByRole("dialog")).toBeVisible();
    await user.click(cell("Friday, March 7, 2025"));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith({ start: "2025-03-05", end: "2025-03-07" });
    expect(screen.getByRole("dialog", { hidden: true })).not.toBeVisible();
    expect(end()).toHaveValue("3/7/2025");

    await user.click(screen.getByRole("button", { name: "Choose dates" }));
    await settle();
    const middle = cell("Thursday, March 6, 2025");
    expect(middle).toHaveAttribute("aria-selected", "true");
    expect(middle).toHaveAttribute("data-in-range");
    expect(cell("Wednesday, March 5, 2025")).toHaveAttribute("data-range-start");
    expect(cell("Friday, March 7, 2025")).toHaveAttribute("data-range-end");
    expect(middle).toHaveClass("c");
  });

  it("read-only: the fields and the button", async () => {
    render(DateRangePicker, {
      props: { readOnly: true },
      attrs: { "aria-label": "Stay", class: "mine" },
    });
    await settle();
    expect(screen.getByRole("group", { name: "Stay" })).toHaveClass(
      "mild-date-range-picker",
      "mine",
    );
    expect(start()).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Choose dates" })).toBeDisabled();
  });
});
