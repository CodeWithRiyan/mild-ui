import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./index";

const segment = (name: string) => screen.getByRole("spinbutton", { name });

// WAI-ARIA APG spinbutton: ArrowUp/ArrowDown step, PageUp/PageDown step by a larger amount,
// Home/End jump to the minimum and maximum. Digits type; Left/Right move between segments.
describe("TimePicker keyboard (APG spinbutton pattern)", () => {
  it("Tab walks through the segments in order", async () => {
    const user = userEvent.setup();
    render(() => [
      h(TimePicker, { defaultValue: "09:30" }),
      h("button", { type: "button" }, "After"),
    ]);
    await user.tab();
    expect(segment("Hour")).toHaveFocus();
    await user.tab();
    expect(segment("Minute")).toHaveFocus();
    await user.tab();
    expect(segment("AM/PM")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it.each([
    ["{ArrowUp}", "Hour", "10"],
    ["{ArrowDown}", "Hour", "8"],
    ["{PageUp}", "Minute", "40"],
    ["{PageDown}", "Minute", "20"],
    ["{Home}", "Hour", "1"],
    ["{End}", "Hour", "12"],
    ["{End}", "Minute", "59"],
    ["{Home}", "Minute", "0"],
  ])("%s on %s sets aria-valuenow to %s", async (key, name, expected) => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "09:30" }));
    segment(name).focus();
    await user.keyboard(key);
    expect(segment(name)).toHaveAttribute("aria-valuenow", expected);
  });

  it("ArrowUp or ArrowDown on AM/PM toggles the period", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { defaultValue: "09:30", onChange }));
    segment("AM/PM").focus();
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("21:30");
    await user.keyboard("{ArrowDown}");
    expect(onChange).toHaveBeenLastCalledWith("09:30");
  });

  it("wraps the hour of a 24-hour clock over midnight", async () => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "23:00", locale: "id-ID" }));
    segment("Jam").focus();
    await user.keyboard("{ArrowUp}");
    expect(segment("Jam")).toHaveAttribute("aria-valuenow", "0");
  });

  it("ArrowRight and ArrowLeft move between segments", async () => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "09:30" }));
    segment("Hour").focus();
    await user.keyboard("{ArrowRight}");
    expect(segment("Minute")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(segment("Hour")).toHaveFocus();
  });

  it("typing two digits fills the hour and moves on to the minute", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { locale: "id-ID", onChange }));
    segment("Jam").focus();
    await user.keyboard("1");
    expect(segment("Jam")).toHaveFocus();
    await user.keyboard("4");
    expect(segment("Menit")).toHaveFocus();
    await user.keyboard("35");
    expect(onChange).toHaveBeenLastCalledWith("14:35");
  });

  it("typing p sets PM", async () => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "09:30" }));
    segment("AM/PM").focus();
    await user.keyboard("p");
    expect(segment("AM/PM")).toHaveAttribute("aria-valuetext", "PM");
  });

  it("Backspace clears the time", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { defaultValue: "09:30", onChange }));
    segment("Hour").focus();
    await user.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(segment("Hour")).toHaveAttribute("aria-valuetext", "Empty");
  });

  it("ArrowUp on an empty field starts at midnight", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { onChange }));
    segment("Hour").focus();
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith("00:00");
  });

  it("steps minutes by minuteStep", async () => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "09:30", minuteStep: 15 }));
    segment("Minute").focus();
    await user.keyboard("{ArrowUp}");
    expect(segment("Minute")).toHaveAttribute("aria-valuenow", "45");
  });

  it("stays inside min and max", async () => {
    const user = userEvent.setup();
    render(h(TimePicker, { defaultValue: "16:30", locale: "id-ID", min: "09:00", max: "17:00" }));
    segment("Jam").focus();
    await user.keyboard("{ArrowUp}");
    expect(segment("Jam")).toHaveAttribute("aria-valuenow", "17");
    expect(segment("Menit")).toHaveAttribute("aria-valuenow", "0");
  });

  it("ignores keys when read-only", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { defaultValue: "09:30", readOnly: true, onChange }));
    segment("Hour").focus();
    await user.keyboard("{ArrowUp}1");
    expect(onChange).not.toHaveBeenCalled();
  });
});
