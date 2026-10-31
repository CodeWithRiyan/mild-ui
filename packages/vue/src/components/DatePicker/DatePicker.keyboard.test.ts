import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./index";

const base = { defaultMonth: new Date(2024, 2, 13), today: new Date(2024, 2, 13) };
const trigger = (): HTMLElement =>
  document.querySelector<HTMLElement>("button[aria-haspopup=dialog]") as HTMLElement;

// WAI-ARIA APG date picker dialog: Enter/Space on the button open the dialog, focus lands on the
// day grid, Tab stays inside the dialog, Escape closes it and returns focus to the button.
describe("DatePicker keyboard (APG date picker dialog)", () => {
  it.each(["{Enter}", " "])(
    "%j on the trigger opens the dialog on the focused day",
    async (key) => {
      const user = userEvent.setup();
      render(h(DatePicker, base));
      await user.tab();
      expect(trigger()).toHaveFocus();
      await user.keyboard(key);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Wednesday, March 13, 2024" })).toHaveFocus();
    },
  );

  it("Escape closes the dialog and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(h(DatePicker, base));
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("arrow keys move through the grid and Enter picks the day", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(h(DatePicker, { ...base, onChange }));
    await user.click(trigger());
    await user.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    const picked = onChange.mock.calls[0][0] as Date;
    expect([picked.getMonth(), picked.getDate()]).toEqual([2, 21]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("Tab cycles inside the dialog instead of leaving it", async () => {
    const user = userEvent.setup();
    render(h(DatePicker, base));
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "Wednesday, March 13, 2024" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
  });
});
