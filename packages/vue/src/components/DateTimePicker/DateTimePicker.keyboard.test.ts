import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DateTimePicker } from "./index";

const START = new Date(2024, 2, 9, 14, 30);
const base = { defaultMonth: START, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

// WAI-ARIA APG date picker dialog: Tab stays inside the dialog (grid, time segments, Done) and
// wraps; Escape closes it and returns focus to the trigger.
describe("DateTimePicker keyboard (APG date picker dialog)", () => {
  it("Tab walks grid, time segments and Done, then wraps; Escape returns focus", async () => {
    const user = userEvent.setup();
    render(h(DateTimePicker, { ...base, defaultValue: START }));
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Saturday, March 9, 2024" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveFocus();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Previous month" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });
});
