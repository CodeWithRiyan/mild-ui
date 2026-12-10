import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateTimePicker } from "./index";
import { dateTimePickerCases } from "@mild-ui/test-cases/date-time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dateTimePickerCases, rendererFor(dateTimePickerCases));

const date = () => screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement;
const hour = () => screen.getByRole("spinbutton", { name: "Hour" });
const minute = () => screen.getByRole("spinbutton", { name: "Minute" });
const zone = (container: Element) => container.querySelector(".mild-date-time-picker__zone");
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("DateTimePicker", () => {
  it("a typed date with no time yet is the start of that day in the zone", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    const { container } = render(DateTimePicker, {
      props: {
        timeZone: "Asia/Kolkata",
        maxTime: "23:59",
        locale: "en-US",
        name: "at",
        "onUpdate:modelValue": onUpdate,
      },
    });
    await settle();
    await user.type(date(), "3/9/2025{Enter}");
    await settle();
    // 00:00 in Kolkata (UTC+5:30) is 18:30 UTC the day before.
    expect(onUpdate).toHaveBeenLastCalledWith(new Date("2025-03-08T18:30:00.000Z"));
    expect(hour()).toHaveTextContent("--");
    expect(container.querySelector('input[name="at"]')).toHaveValue("2025-03-08T18:30:00.000Z");
    expect(zone(container)).toHaveTextContent("Asia/Kolkata (GMT+5:30)");

    hour().focus();
    await user.keyboard("1");
    await settle();
    expect(hour()).toHaveTextContent("01");
    await user.keyboard("7");
    await user.keyboard("45");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(new Date("2025-03-09T12:15:00.000Z"));

    await user.clear(date());
    await user.tab();
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(null);
  });

  it("a time in a daylight-saving gap is the instant just after it", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(DateTimePicker, {
      props: {
        // 2025-03-09 in New York: clocks jump from 02:00 to 03:00.
        defaultValue: new Date("2025-03-09T06:30:00.000Z"),
        timeZone: "America/New_York",
        locale: "en-US",
        "onUpdate:modelValue": onUpdate,
      },
    });
    await settle();
    expect(hour()).toHaveTextContent("01");
    hour().focus();
    await user.keyboard("{ArrowUp}");
    // 02:30 does not exist that night: 03:30 EDT, 07:30 UTC.
    expect(onUpdate).toHaveBeenLastCalledWith(new Date("2025-03-09T07:30:00.000Z"));
    await settle();
    expect(hour()).toHaveTextContent("03");
  });

  it("controlled: the parent's value and zone decide what the fields show", async () => {
    const value = new Date("2025-01-15T02:30:00.000Z");
    const user = userEvent.setup();
    const { container, rerender } = render(DateTimePicker, {
      props: { modelValue: value, timeZone: "Asia/Jakarta", locale: "en-US" },
    });
    await settle();
    expect(date()).toHaveValue("1/15/2025");
    expect(hour()).toHaveTextContent("09");
    await rerender({ timeZone: "Pacific/Kiritimati" });
    await settle();
    expect(hour()).toHaveTextContent("16");
    expect(zone(container)).toHaveTextContent("Pacific/Kiritimati (GMT+14)");
    // The parent ignores a change: the fields show its value again.
    hour().focus();
    await user.keyboard("{ArrowUp}");
    await settle();
    expect(hour()).toHaveTextContent("16");
    await rerender({ modelValue: null });
    await settle();
    expect(date()).toHaveValue("");
    expect(minute()).toHaveTextContent("--");
    await rerender({ modelValue: new Date(Number.NaN) });
    await settle();
    expect(date()).toHaveValue("");
  });

  it("with no timeZone: the runtime's zone once mounted", async () => {
    const runtime = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { container } = render(DateTimePicker, { props: { locale: "en-US" } });
    await settle();
    expect(zone(container)?.textContent).toContain(runtime);
  });

  it("class, labels and ui", async () => {
    const { container } = render(DateTimePicker, {
      props: {
        timeZone: "UTC",
        label: "Starts",
        dateLabel: "Day",
        timeLabel: "At",
        readOnly: true,
        invalid: true,
        size: "sm",
        ui: { date: "d", time: "t", zone: "z" },
      },
      attrs: { class: "mine" },
    });
    await settle();
    const group = screen.getByRole("group", { name: "Starts" });
    expect(group).toHaveClass("mine", "mild-date-time-picker--sm");
    expect(group).toHaveAttribute("data-invalid");
    expect(screen.getByRole("textbox", { name: "Day" })).toHaveAttribute("readonly");
    expect(screen.getByRole("group", { name: "At" })).toHaveClass("t");
    expect(container.querySelector(".mild-date-time-picker__date")).toHaveClass("d");
    expect(zone(container)).toHaveClass("z");
    expect(group).toHaveAttribute("aria-describedby", zone(container)?.id);
  });

  it("Indonesia's three zones: WIB, WITA and WIT show the same instant an hour apart", async () => {
    const instant = new Date("2025-01-15T02:30:00.000Z");
    const zones = [
      ["Asia/Jakarta", "09", "GMT+7"],
      ["Asia/Makassar", "10", "GMT+8"],
      ["Asia/Jayapura", "11", "GMT+9"],
    ] as const;
    for (const [timeZone, hourText, offset] of zones) {
      const { container, unmount } = render(DateTimePicker, {
        props: { defaultValue: instant, timeZone, locale: "id-ID" },
      });
      await settle();
      expect(date()).toHaveValue("15/1/2025");
      expect(hour()).toHaveTextContent(hourText);
      expect(minute()).toHaveTextContent("30");
      expect(zone(container)).toHaveTextContent(`${timeZone} (${offset})`);
      unmount();
    }
  });
});
