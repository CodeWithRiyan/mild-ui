import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { datePickerCases } from "@mild-ui/test-cases/date-picker";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { DatePicker } from "./index";

runComponentCases(datePickerCases, (c) => h(DatePicker, caseProps(c)));

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

describe("DatePicker", () => {
  it("opens the calendar in a dialog on click and marks the trigger expanded", async () => {
    const user = userEvent.setup();
    render(h(DatePicker, base));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", screen.getByRole("dialog").id);
  });

  it("mounts the dialog in the body, outside the component", async () => {
    const user = userEvent.setup();
    const { container } = render(h(DatePicker, base));
    await user.click(trigger());
    expect(container).not.toContainElement(screen.getByRole("dialog"));
  });

  it("picks a day, reports a local date, closes and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onUpdate = vi.fn();
    render(h(DatePicker, { ...base, onChange, "onUpdate:modelValue": onUpdate }));
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    const picked = onChange.mock.calls[0][0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2024, 2, 9]);
    expect(onUpdate).toHaveBeenCalledWith(picked);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "March 9, 2024" })).toHaveFocus();
  });

  it("does not pick a day outside min and max", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DatePicker, { ...base, min: new Date(2024, 2, 10), onChange }));
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on a press outside without stealing focus", async () => {
    const user = userEvent.setup();
    render(() => [h(DatePicker, base), h("button", { type: "button" }, "Elsewhere")]);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("toggles closed when the trigger is pressed again", async () => {
    const user = userEvent.setup();
    render(h(DatePicker, base));
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("clears the day and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DatePicker, { ...base, defaultValue: MARCH_9, clearable: true, onChange }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: "Select a date" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("follows a controlled value", async () => {
    const { rerender } = render(h(DatePicker, { ...base, modelValue: MARCH_9 }));
    expect(screen.getByRole("button", { name: "March 9, 2024" })).toBeInTheDocument();
    await rerender({ ...base, modelValue: new Date(2024, 2, 20) });
    expect(screen.getByRole("button", { name: "March 20, 2024" })).toBeInTheDocument();
  });

  it("supports controlled open state", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const { rerender } = render(h(DatePicker, { ...base, open: false, "onUpdate:open": onOpen }));
    await user.click(trigger());
    expect(onOpen).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await rerender({ ...base, open: true, "onUpdate:open": onOpen });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("names the trigger from aria-labelledby plus the value", () => {
    render(() => [
      h("span", { id: "label" }, "Birthday"),
      h(DatePicker, { ...base, ariaLabelledby: "label", defaultValue: MARCH_9 }),
    ]);
    expect(screen.getByRole("button", { name: "Birthday March 9, 2024" })).toBeInTheDocument();
  });

  it("submits the picked day as plain YYYY-MM-DD text", async () => {
    const user = userEvent.setup();
    render(h(DatePicker, { ...base, name: "d" }));
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Sunday, March 31, 2024" }));
    expect(document.querySelector('input[name="d"]')).toHaveValue("2024-03-31");
  });

  it("merges class on the wrapper and triggerClass on the trigger", () => {
    render(h(DatePicker, { class: "mine", triggerClass: "theirs" }));
    expect(trigger().parentElement).toHaveClass("mild-date-picker", "mine");
    expect(trigger()).toHaveClass("theirs");
  });

  itHasNoSeriousAxeViolations("DatePicker open", () =>
    h(DatePicker, { ...base, ariaLabel: "Birthday", defaultOpen: true, defaultValue: MARCH_9 }),
  );
  itHasNoSeriousAxeViolations("DatePicker closed", () =>
    h(DatePicker, { ...base, ariaLabel: "Birthday", invalid: true }),
  );
});
