import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { DateTimePicker } from "./DateTimePicker";

const START = new Date(2024, 2, 9, 14, 30);
const base = { defaultMonth: START, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

describe("DateTimePicker", () => {
  it("reports a day at 00:00 first, and keeps the popup open for the time", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateTimePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    const first = onValueChange.mock.calls[0][0] as Date;
    expect([first.getDate(), first.getHours(), first.getMinutes()]).toEqual([9, 0, 0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("adjusts the time of the chosen day from the keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateTimePicker {...base} defaultValue={START} onValueChange={onValueChange} />);
    await user.click(trigger());
    screen.getByRole("spinbutton", { name: "Hour" }).focus();
    await user.keyboard("{ArrowUp}");
    const next = onValueChange.mock.calls[0][0] as Date;
    expect([next.getDate(), next.getHours(), next.getMinutes()]).toEqual([9, 15, 30]);
    expect(trigger()).toHaveTextContent("Mar 9, 2024, 3:30 PM");
  });

  it("holds a time set before any day and applies it to the first day picked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateTimePicker {...base} locale="id-ID" onValueChange={onValueChange} />);
    await user.click(trigger());
    screen.getByRole("spinbutton", { name: "Jam" }).focus();
    await user.keyboard("0930");
    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Sabtu, 9 Maret 2024" }));
    const value = onValueChange.mock.calls[0][0] as Date;
    expect([value.getDate(), value.getHours(), value.getMinutes()]).toEqual([9, 9, 30]);
  });

  it("Done closes the popup and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DateTimePicker {...base} defaultValue={START} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("clears the value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DateTimePicker {...base} defaultValue={START} clearable onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it("follows a controlled value", () => {
    const { rerender } = render(<DateTimePicker {...base} value={START} />);
    expect(trigger()).toHaveTextContent("Mar 9, 2024, 2:30 PM");
    rerender(<DateTimePicker {...base} value={new Date(2024, 2, 10, 8, 0)} />);
    expect(trigger()).toHaveTextContent("Mar 10, 2024, 8:00 AM");
  });

  it("forwards a ref", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DateTimePicker ref={ref} />);
    expect(ref.current).toHaveClass("mild-date-picker");
  });

  itHasNoSeriousAxeViolations("DateTimePicker open", () => (
    <DateTimePicker {...base} aria-label="Starts" defaultOpen defaultValue={START} />
  ));
});
