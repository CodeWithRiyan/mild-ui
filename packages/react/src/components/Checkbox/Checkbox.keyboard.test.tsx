import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

// WAI-ARIA APG checkbox: Tab focuses, Space toggles. Enter does not (that is a form submit key).
describe("Checkbox keyboard (APG checkbox pattern)", () => {
  it("Tab moves focus to the checkbox", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Terms" />);
    await user.tab();
    expect(screen.getByRole("checkbox", { name: "Terms" })).toHaveFocus();
  });

  it("Space checks and unchecks", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Terms" onCheckedChange={onCheckedChange} />);
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox")).toBeChecked();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("Enter does not toggle", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Terms" />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("Space does not change a disabled checkbox", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Off" disabled />);
    screen.getByRole("checkbox").focus();
    await user.keyboard(" ");
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });
});
