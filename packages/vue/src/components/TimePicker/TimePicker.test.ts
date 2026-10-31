import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { timePickerCases } from "@mild-ui/test-cases/time-picker";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { TimePicker } from "./index";

runComponentCases(timePickerCases, (c) => h(TimePicker, caseProps(c)));

describe("TimePicker", () => {
  it("follows a controlled value and does not change by itself", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(h(TimePicker, { modelValue: "09:30", onChange }));
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenCalledWith("10:30");
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute("aria-valuenow", "9");
    await rerender({ modelValue: "11:45", onChange });
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute("aria-valuenow", "11");
  });

  it("emits update:modelValue", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(h(TimePicker, { defaultValue: "09:30", "onUpdate:modelValue": onUpdate }));
    screen.getByRole("spinbutton", { name: "Minute" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(onUpdate).toHaveBeenCalledWith("09:31");
  });

  it("treats an invalid value as empty", () => {
    render(h(TimePicker, { modelValue: "nope" }));
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveAttribute(
      "aria-valuetext",
      "Empty",
    );
  });

  it("names the group from aria-labelledby", () => {
    render(() => [
      h("span", { id: "label" }, "Opens at"),
      h(TimePicker, { ariaLabelledby: "label" }),
    ]);
    expect(screen.getByRole("group", { name: "Opens at" })).toBeInTheDocument();
  });

  it("passes class to the root", () => {
    render(h(TimePicker, { class: "mine" }));
    expect(screen.getByRole("group")).toHaveClass("mild-time-picker", "mine");
  });

  it("ignores unrelated keys", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(TimePicker, { defaultValue: "09:30", onChange }));
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await user.keyboard("{Escape}x{Control>}{ArrowUp}{/Control}");
    expect(onChange).not.toHaveBeenCalled();
  });

  itHasNoSeriousAxeViolations("TimePicker", () =>
    h(TimePicker, { ariaLabel: "Start", defaultValue: "09:30" }),
  );
});
