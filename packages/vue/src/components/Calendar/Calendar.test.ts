import { createSSRApp, defineComponent, h, nextTick, ref } from "vue";
import { render, screen, fireEvent } from "@testing-library/vue";
import { renderToString } from "vue/server-renderer";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar } from "./index";
import { DateTimePicker } from "../DateTimePicker";

import { calendarCases } from "@mild-ui/test-cases/calendar";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(calendarCases, rendererFor(calendarCases));

const cell = (name: string) => screen.getByRole("gridcell", { name });
const grid = () => screen.getByRole("grid");
const settle = async () => {
  await nextTick();
  await nextTick();
};

afterEach(() => {
  vi.useRealTimers();
});

describe("Calendar", () => {
  it("a click picks a day; v-model is an ISO date", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(Calendar, {
      props: { defaultValue: "2025-01-15", locale: "en-US", "onUpdate:modelValue": onUpdate },
    });
    await settle();
    await user.click(cell("Monday, January 20, 2025"));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith("2025-01-20");
    expect(cell("Monday, January 20, 2025")).toHaveAttribute("aria-selected", "true");
    expect(cell("Monday, January 20, 2025")).toHaveAttribute("tabindex", "0");
    expect(cell("Wednesday, January 15, 2025")).not.toHaveAttribute("aria-selected");
  });

  it("controlled: the value comes from the parent, a new one shows its month", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(Calendar, {
      props: { modelValue: "2025-01-15", locale: "en-US", "onUpdate:modelValue": onUpdate },
    });
    await settle();
    await user.click(cell("Monday, January 20, 2025"));
    expect(onUpdate).toHaveBeenCalledWith("2025-01-20");
    expect(cell("Wednesday, January 15, 2025")).toHaveAttribute("aria-selected", "true");
    await rerender({ modelValue: "2025-06-01" });
    await settle();
    expect(grid()).toHaveAccessibleName("June 2025");
    expect(cell("Sunday, June 1, 2025")).toHaveAttribute("tabindex", "0");
    await rerender({ modelValue: null, defaultMonth: "2024-03-10" });
    await settle();
    expect(grid()).toHaveAccessibleName("March 2024");
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull();
  });

  it("the month buttons move a month and report it; min and max stop them", async () => {
    const onMonthChange = vi.fn();
    const user = userEvent.setup();
    render(Calendar, {
      props: {
        defaultValue: "2025-01-31",
        min: "2024-12-15",
        max: "2025-02-10",
        locale: "en-US",
        onMonthChange,
      },
    });
    await settle();
    const previous = screen.getByRole("button", { name: "Previous month" });
    const next = screen.getByRole("button", { name: "Next month" });
    await user.click(next);
    expect(grid()).toHaveAccessibleName("February 2025");
    expect(onMonthChange).toHaveBeenLastCalledWith("2025-02");
    expect(cell("Monday, February 10, 2025")).toHaveAttribute("tabindex", "0");
    expect(next).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    expect(grid()).toHaveAccessibleName("February 2025");
    await user.click(previous);
    await user.click(previous);
    expect(grid()).toHaveAccessibleName("December 2024");
    expect(onMonthChange).toHaveBeenLastCalledWith("2024-12");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    await user.click(previous);
    expect(grid()).toHaveAccessibleName("December 2024");
  });

  it("isDateDisabled days can be focused but not picked", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
    render(Calendar, {
      props: {
        defaultValue: "2025-01-15",
        isDateDisabled: weekend,
        locale: "en-US",
        "onUpdate:modelValue": onUpdate,
      },
    });
    await settle();
    const saturday = cell("Saturday, January 18, 2025");
    expect(saturday).toHaveAttribute("aria-disabled", "true");
    await user.click(saturday);
    saturday.focus();
    await user.keyboard("{Enter}");
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("marks today in its time zone once mounted", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    // 2025-03-10 23:30 UTC: already March 11 in Jakarta, still March 10 in New York.
    vi.setSystemTime(new Date(Date.UTC(2025, 2, 10, 23, 30)));
    const { unmount } = render(Calendar, { props: { timeZone: "Asia/Jakarta", locale: "en-US" } });
    await settle();
    expect(grid()).toHaveAccessibleName("March 2025");
    expect(cell("Tuesday, March 11, 2025")).toHaveAttribute("aria-current", "date");
    expect(cell("Tuesday, March 11, 2025")).toHaveAttribute("tabindex", "0");
    unmount();
    render(Calendar, { props: { timeZone: "America/New_York", locale: "en-US" } });
    await settle();
    expect(cell("Monday, March 10, 2025")).toHaveAttribute("aria-current", "date");
  });

  it("class, style and ui land on the parts", async () => {
    const { container } = render(Calendar, {
      props: {
        defaultValue: "2025-01-15",
        ui: { header: "h", title: "t", nav: "n", grid: "g", weekday: "w", cell: "c" },
      },
      attrs: { class: "mine", "data-testid": "calendar" },
    });
    await settle();
    const root = screen.getByTestId("calendar");
    expect(root).toHaveClass("mild-calendar", "mine");
    expect(container.querySelector(".mild-calendar__header")).toHaveClass("h");
    expect(container.querySelector(".mild-calendar__title")).toHaveClass("t");
    expect(screen.getByRole("button", { name: "Next month" })).toHaveClass("n");
    expect(grid()).toHaveClass("g");
    expect(screen.getAllByRole("columnheader")[0]).toHaveClass("w");
    expect(container.querySelector("[data-date]")).toHaveClass("c");
    await fireEvent.keyDown(container.querySelector('[data-date="2025-01-15"]')!, { key: "x" });
  });
});

describe("date components and hydration", () => {
  it("read no zone while hydrating: today and the runtime's zone come after", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const runtime = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const App = defineComponent({
      setup: () => () => [h(Calendar, { locale: "en-US" }), h(DateTimePicker, { locale: "en-US" })],
    });
    const html = await renderToString(createSSRApp(App));
    expect(html).not.toContain("aria-current");
    expect(html).toContain("UTC (GMT)");
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const app = createSSRApp(App);
    app.mount(container);
    await settle();
    const messages = [...warn.mock.calls, ...error.mock.calls].map((call) => String(call[0]));
    expect(messages.filter((message) => /hydration/i.test(message))).toEqual([]);
    expect(container.querySelector('[aria-current="date"]')).toBeInTheDocument();
    expect(container.querySelector(".mild-date-time-picker__zone")?.textContent).toContain(runtime);
    app.unmount();
    container.remove();
    warn.mockRestore();
    error.mockRestore();
  });

  it("a parent's v-model drives the calendar", async () => {
    const value = ref<string | null>("2025-01-15");
    const user = userEvent.setup();
    render({
      setup: () => () =>
        h(Calendar, {
          modelValue: value.value,
          "onUpdate:modelValue": (next: string) => (value.value = next),
          locale: "en-US",
        }),
    });
    await settle();
    await user.click(cell("Friday, January 17, 2025"));
    await settle();
    expect(value.value).toBe("2025-01-17");
    expect(cell("Friday, January 17, 2025")).toHaveAttribute("aria-selected", "true");
  });
});
