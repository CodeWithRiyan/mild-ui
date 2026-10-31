import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DateTimePicker } from "./DateTimePicker";

const START = new Date(2024, 2, 9, 14, 30);
const base = { defaultMonth: START, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

describe("DateTimePicker keyboard (APG date picker dialog)", () => {
  it("opens on the chosen day and Tab walks grid, time segments and Done, then wraps", async () => {
    const user = userEvent.setup();
    render(<DateTimePicker {...base} defaultValue={START} />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("spinbutton", { name: "AM/PM" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Previous month" })).toHaveFocus();
  });

  it("Escape closes the dialog and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DateTimePicker {...base} defaultValue={START} />);
    await user.click(trigger());
    screen.getByRole("spinbutton", { name: "Minute" }).focus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });
});
