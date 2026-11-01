import { h } from "vue";
import { render } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import type { UseCalendarOptions } from "../../types/calendar";
import { Calendar } from "./index";

let readOptions: (() => UseCalendarOptions) | undefined;

vi.mock("../../composables/useCalendar", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../composables/useCalendar")>();
  return {
    useCalendar: (getOptions: () => UseCalendarOptions) => {
      readOptions = getOptions;
      return actual.useCalendar(getOptions);
    },
  };
});

describe("Calendar", () => {
  it("does not report a selection that has no day", () => {
    const onChange = vi.fn();
    const { emitted } = render(h(Calendar, { onChange }));
    readOptions?.().onSelectionChange?.({ start: null, end: null });
    expect(onChange).not.toHaveBeenCalled();
    expect(emitted("update:modelValue")).toBeUndefined();
    const day = new Date(2024, 2, 9);
    readOptions?.().onSelectionChange?.({ start: day, end: null });
    expect(onChange).toHaveBeenCalledWith(day);
  });
});
