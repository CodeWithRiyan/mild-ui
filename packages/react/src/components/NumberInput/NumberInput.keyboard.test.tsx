import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { NumberInput } from "./NumberInput";

// WAI-ARIA APG spinbutton: Up/Down change by a step, PageUp/PageDown by a larger step,
// Home/End go to the minimum and maximum.
describe("NumberInput keyboard (APG spinbutton pattern)", () => {
  async function focusField(): Promise<ReturnType<typeof userEvent.setup>> {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Quantity" defaultValue={5} min={0} max={20} />);
    await user.tab();
    expect(screen.getByRole("spinbutton")).toHaveFocus();
    return user;
  }

  it.each([
    ["{ArrowUp}", "6"],
    ["{ArrowDown}", "4"],
    ["{PageUp}", "15"],
    ["{PageDown}", "0"],
    ["{Home}", "0"],
    ["{End}", "20"],
  ])("%s changes 5 to %s", async (key, expected) => {
    const user = await focusField();
    await user.keyboard(key);
    expect(screen.getByRole("spinbutton")).toHaveValue(expected);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", expected);
  });

  it("Tab skips the stepper buttons", async () => {
    const user = userEvent.setup();
    render(
      <>
        <NumberInput aria-label="Quantity" />
        <button type="button">After</button>
      </>,
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("Enter commits and clamps the typed number", async () => {
    const user = await focusField();
    await user.clear(screen.getByRole("spinbutton"));
    await user.keyboard("99{Enter}");
    expect(screen.getByRole("spinbutton")).toHaveValue("20");
  });
});
