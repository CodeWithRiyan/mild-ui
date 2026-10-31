import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./DateRangePicker";

const base = { defaultMonth: new Date(2024, 2, 13), today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

describe("DateRangePicker keyboard (APG date picker dialog)", () => {
  it("Enter opens the dialog on the focused day, Escape closes and returns focus", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker {...base} />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Wednesday, March 13, 2024" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("two Enter presses on moved days pick the range", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DateRangePicker {...base} onValueChange={onValueChange} />);
    await user.click(trigger());
    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}{Enter}");
    const range = onValueChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([13, 21]);
    expect(trigger()).toHaveFocus();
  });
});
