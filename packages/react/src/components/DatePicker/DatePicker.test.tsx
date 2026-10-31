import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { DatePicker } from "./DatePicker";

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

describe("DatePicker", () => {
  it("opens the calendar in a dialog on click and marks the trigger expanded", async () => {
    const user = userEvent.setup();
    render(<DatePicker {...base} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", screen.getByRole("dialog").id);
  });

  it("mounts the dialog in the body, outside the component", async () => {
    const user = userEvent.setup();
    const { container } = render(<DatePicker {...base} />);
    await user.click(trigger());
    expect(container).not.toContainElement(screen.getByRole("dialog"));
  });

  it("picks a day, reports a local date, closes and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    const picked = onValueChange.mock.calls[0][0] as Date;
    expect([picked.getFullYear(), picked.getMonth(), picked.getDate()]).toEqual([2024, 2, 9]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "March 9, 2024" })).toHaveFocus();
  });

  it("does not pick a day outside min and max", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker {...base} min={new Date(2024, 2, 10)} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes on a press outside without stealing focus", async () => {
    const user = userEvent.setup();
    render(
      <>
        <DatePicker {...base} />
        <button type="button">Elsewhere</button>
      </>,
    );
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("toggles closed when the trigger is pressed again", async () => {
    const user = userEvent.setup();
    render(<DatePicker {...base} />);
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("clears the day and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker {...base} defaultValue={MARCH_9} clearable onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(screen.getByRole("button", { name: "Select a date" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("follows a controlled value", async () => {
    const { rerender } = render(<DatePicker {...base} value={MARCH_9} />);
    expect(screen.getByRole("button", { name: "March 9, 2024" })).toBeInTheDocument();
    rerender(<DatePicker {...base} value={new Date(2024, 2, 20)} />);
    expect(screen.getByRole("button", { name: "March 20, 2024" })).toBeInTheDocument();
  });

  it("supports controlled open state", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(<DatePicker {...base} open={false} onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<DatePicker {...base} open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("names the trigger from aria-labelledby plus the value", () => {
    render(
      <>
        <span id="label">Birthday</span>
        <DatePicker {...base} aria-labelledby="label" defaultValue={MARCH_9} />
      </>,
    );
    expect(screen.getByRole("button", { name: "Birthday March 9, 2024" })).toBeInTheDocument();
  });

  it("submits the picked day as plain YYYY-MM-DD text", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker {...base} onValueChange={onValueChange} name="d" />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Sunday, March 31, 2024" }));
    expect(document.querySelector('input[name="d"]')).toHaveValue("2024-03-31");
  });

  it("forwards a ref and merges className on the wrapper", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DatePicker ref={ref} className="mine" triggerClassName="theirs" />);
    expect(ref.current).toHaveClass("mild-date-picker", "mine");
    expect(trigger()).toHaveClass("theirs");
  });

  itHasNoSeriousAxeViolations("DatePicker open", () => (
    <DatePicker {...base} aria-label="Birthday" defaultOpen defaultValue={MARCH_9} />
  ));
  itHasNoSeriousAxeViolations("DatePicker closed", () => (
    <DatePicker {...base} aria-label="Birthday" invalid />
  ));
});
