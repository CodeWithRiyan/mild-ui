import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { calendarLabels } from "@mild-ui/primitives/calendar";
import DateTimePanel from "./DateTimePanel.vue";

const base = {
  labels: calendarLabels("en-US"),
  locale: "en-US",
  defaultMonth: new Date(2024, 2, 9),
  today: new Date(2024, 2, 13),
};
const March9 = "Saturday, March 9, 2024";

describe("DateTimePanel", () => {
  it("commits midnight when a day is picked before any time", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(h(DateTimePanel, { ...base, current: null, onCommit }));
    await user.click(screen.getByRole("button", { name: March9 }));
    expect(onCommit).toHaveBeenCalledWith(new Date(2024, 2, 9, 0, 0));
  });

  it("keeps a time chosen before the day and commits both once there is a day", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(h(DateTimePanel, { ...base, current: null, minuteStep: 15, onCommit }));
    await user.click(screen.getByRole("spinbutton", { name: /hour/i }));
    await user.keyboard("{End}");
    expect(onCommit).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: March9 }));
    const committed = onCommit.mock.calls[0]?.[0] as Date;
    expect(committed.getHours()).toBe(23);
    expect([committed.getMonth(), committed.getDate()]).toEqual([2, 9]);
  });

  it("recommits with the new time when it changes after a day is set", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(h(DateTimePanel, { ...base, current: new Date(2024, 2, 9, 10, 30), onCommit }));
    await user.click(screen.getByRole("spinbutton", { name: /hour/i }));
    await user.keyboard("{ArrowUp}");
    const committed = onCommit.mock.calls.at(-1)?.[0] as Date;
    expect(committed.getHours()).toBe(11);
    expect(committed.getMinutes()).toBe(30);
  });

  it("clears the time without a commit while no day is chosen", async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(h(DateTimePanel, { ...base, current: null, onCommit }));
    await user.click(screen.getByRole("spinbutton", { name: /hour/i }));
    await user.keyboard("{End}{Backspace}");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("emits done from the Done button", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    render(h(DateTimePanel, { ...base, current: null, onDone }));
    await user.click(screen.getByRole("button", { name: base.labels.done }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
