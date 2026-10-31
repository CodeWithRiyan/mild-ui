import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PinInput } from "./PinInput";

const cell = (position: number, length = 4): HTMLElement =>
  screen.getByRole("textbox", { name: `Digit ${position} of ${length}` });

// No APG pattern covers a segmented code field; these are the conventions of OTP inputs.
describe("PinInput keyboard", () => {
  async function setup(props: Partial<React.ComponentProps<typeof PinInput>> = {}) {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={4} {...props} />);
    await user.tab();
    return user;
  }

  it("Tab enters the first cell", async () => {
    await setup();
    expect(cell(1)).toHaveFocus();
  });

  it("typing a digit fills the cell and moves to the next", async () => {
    const user = await setup();
    await user.keyboard("12");
    expect(cell(1)).toHaveValue("1");
    expect(cell(2)).toHaveValue("2");
    expect(cell(3)).toHaveFocus();
  });

  it("ignores letters in a numeric code", async () => {
    const user = await setup();
    await user.keyboard("a1");
    expect(cell(1)).toHaveValue("1");
  });

  it("Backspace clears the cell, then steps back", async () => {
    const user = await setup({ defaultValue: "123" });
    cell(3).focus();
    await user.keyboard("{Backspace}");
    expect(cell(3)).toHaveValue("");
    await user.keyboard("{Backspace}");
    expect(cell(2)).toHaveValue("");
    expect(cell(2)).toHaveFocus();
  });

  it("arrow keys, Home and End move between cells", async () => {
    const user = await setup({ defaultValue: "1234" });
    await user.keyboard("{ArrowRight}");
    expect(cell(2)).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(cell(1)).toHaveFocus();
    await user.keyboard("{End}");
    expect(cell(4)).toHaveFocus();
    await user.keyboard("{Home}");
    expect(cell(1)).toHaveFocus();
  });
});
