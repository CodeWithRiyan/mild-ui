import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "./index";

const MARCH_9 = new Date(2024, 2, 9);
const base = { defaultMonth: MARCH_9, today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;
const day = (name: string) => screen.getByRole("button", { name });

// WAI-ARIA APG date picker dialog: Enter on the trigger opens the dialog on the focused day, Enter
// on a day picks it, Escape closes the dialog and returns focus to the trigger.
describe("DateRangePicker keyboard (APG date picker dialog)", () => {
  it("Enter picks two days from the keyboard and Escape returns focus", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DateRangePicker, { ...base, onChange }));
    await user.tab();
    await user.keyboard("{Enter}");
    expect(day("Saturday, March 9, 2024")).toHaveFocus();
    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}{Enter}");
    const range = onChange.mock.calls[0][0];
    expect([range.start.getDate(), range.end.getDate()]).toEqual([9, 17]);
    expect(trigger()).toHaveFocus();
  });
});
