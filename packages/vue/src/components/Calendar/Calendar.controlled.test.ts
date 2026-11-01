import { h } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseCalendarOptions } from "../../types/calendar";
import { Calendar } from "./index";

const captured = vi.hoisted(() => ({ options: null as (() => UseCalendarOptions) | null }));

vi.mock("../../composables/useCalendar", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../composables/useCalendar")>();
  return {
    ...actual,
    useCalendar: (getOptions: () => UseCalendarOptions) => {
      captured.options = getOptions;
      return actual.useCalendar(getOptions);
    },
  };
});

const base = { defaultMonth: new Date(2024, 2, 9), today: new Date(2024, 2, 13) };

beforeEach(() => {
  captured.options = null;
});

describe("Calendar (controlled)", () => {
  it("shows the model value and reports picks without moving the selection itself", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      h(Calendar, { ...base, modelValue: new Date(2024, 2, 5), "onUpdate:modelValue": onUpdate }),
    );
    await user.click(screen.getByRole("button", { name: "Saturday, March 9, 2024" }));
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Tuesday, March 5, 2024" })).toHaveAttribute(
      "data-selected",
    );
  });

  it("ignores a selection change that has no start day", () => {
    const onChange = vi.fn();
    const onUpdate = vi.fn();
    render(h(Calendar, { ...base, onChange, "onUpdate:modelValue": onUpdate }));
    captured.options?.().onSelectionChange?.({ start: null, end: null });
    expect(onChange).not.toHaveBeenCalled();
    expect(onUpdate).not.toHaveBeenCalled();
  });
});
