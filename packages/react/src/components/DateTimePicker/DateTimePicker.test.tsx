import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateTimePicker } from "./DateTimePicker";

const date = () => screen.getByRole("textbox", { name: "Date" }) as HTMLInputElement;
const hour = () => screen.getByRole("spinbutton", { name: "Hour" });
const minute = () => screen.getByRole("spinbutton", { name: "Minute" });
const zone = (container: HTMLElement) => container.querySelector(".mild-date-time-picker__zone");

describe("DateTimePicker", () => {
  it("a typed date with no time yet is the start of that day in the zone", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <DateTimePicker
        timeZone="Asia/Kolkata"
        maxTime="23:59"
        locale="en-US"
        onValueChange={onValueChange}
        name="at"
      />,
    );
    await user.type(date(), "3/9/2025{Enter}");
    // 00:00 in Kolkata (UTC+5:30) is 18:30 UTC the day before.
    expect(onValueChange).toHaveBeenLastCalledWith(new Date("2025-03-08T18:30:00.000Z"));
    expect(hour()).toHaveTextContent("--");
    expect(container.querySelector('input[name="at"]')).toHaveValue("2025-03-08T18:30:00.000Z");
    expect(zone(container)).toHaveTextContent("Asia/Kolkata (GMT+5:30)");

    act(() => hour().focus());
    await user.keyboard("1");
    // Half a time: still the start of the day, and the hour stays.
    expect(hour()).toHaveTextContent("01");
    await user.keyboard("7");
    await user.keyboard("45");
    expect(onValueChange).toHaveBeenLastCalledWith(new Date("2025-03-09T12:15:00.000Z"));

    await user.clear(date());
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("a time in a daylight-saving gap is the instant just after it", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <DateTimePicker
        // 2025-03-09 in New York: clocks jump from 02:00 to 03:00.
        defaultValue={new Date("2025-03-09T06:30:00.000Z")}
        timeZone="America/New_York"
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    expect(hour()).toHaveTextContent("01");
    act(() => hour().focus());
    await user.keyboard("{ArrowUp}");
    // 02:30 does not exist that night: 03:30 EDT, 07:30 UTC.
    expect(onValueChange).toHaveBeenLastCalledWith(new Date("2025-03-09T07:30:00.000Z"));
    expect(hour()).toHaveTextContent("03");
  });

  it("controlled: the parent's value and zone decide what the fields show", () => {
    const value = new Date("2025-01-15T02:30:00.000Z");
    const { container, rerender } = render(
      <DateTimePicker value={value} timeZone="Asia/Jakarta" locale="en-US" />,
    );
    expect(date()).toHaveValue("1/15/2025");
    expect(hour()).toHaveTextContent("09");
    rerender(<DateTimePicker value={value} timeZone="Pacific/Kiritimati" locale="en-US" />);
    expect(hour()).toHaveTextContent("16");
    expect(zone(container)).toHaveTextContent("Pacific/Kiritimati (GMT+14)");
    rerender(<DateTimePicker value={null} timeZone="Pacific/Kiritimati" locale="en-US" />);
    expect(date()).toHaveValue("");
    expect(minute()).toHaveTextContent("--");
    rerender(
      <DateTimePicker value={new Date(Number.NaN)} timeZone="Pacific/Kiritimati" locale="en-US" />,
    );
    expect(date()).toHaveValue("");
  });

  it("with no timeZone: UTC on the server, the runtime's zone in the browser", () => {
    const html = renderToString(<DateTimePicker locale="en-US" />);
    expect(html).toContain("UTC (GMT)");
    const runtime = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { container } = render(<DateTimePicker locale="en-US" />);
    expect(zone(container)?.textContent).toContain(runtime);
  });

  it("forwards its ref, className, labels and ui", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <DateTimePicker
        ref={ref}
        timeZone="UTC"
        label="Starts"
        dateLabel="Day"
        timeLabel="At"
        readOnly
        invalid
        size="sm"
        className="mine"
        ui={{ date: "d", time: "t", zone: "z" }}
      />,
    );
    expect(ref.current).toBe(screen.getByRole("group", { name: "Starts" }));
    expect(ref.current).toHaveClass("mine", "mild-date-time-picker--sm");
    expect(ref.current).toHaveAttribute("data-invalid");
    expect(screen.getByRole("textbox", { name: "Day" })).toHaveAttribute("readonly");
    expect(screen.getByRole("group", { name: "At" })).toHaveClass("t");
    expect(container.querySelector(".mild-date-time-picker__date")).toHaveClass("d");
    expect(zone(container)).toHaveClass("z");
    expect(ref.current).toHaveAttribute("aria-describedby", zone(container)?.id);
  });

  it("Indonesia's three zones: WIB, WITA and WIT show the same instant an hour apart", () => {
    const instant = new Date("2025-01-15T02:30:00.000Z");
    const zones = [
      ["Asia/Jakarta", "09", "GMT+7"],
      ["Asia/Makassar", "10", "GMT+8"],
      ["Asia/Jayapura", "11", "GMT+9"],
    ] as const;
    for (const [timeZone, hourText, offset] of zones) {
      const onValueChange = vi.fn();
      const { container, unmount } = render(
        <DateTimePicker
          defaultValue={instant}
          timeZone={timeZone}
          locale="id-ID"
          onValueChange={onValueChange}
        />,
      );
      expect(date()).toHaveValue("15/1/2025");
      expect(hour()).toHaveTextContent(hourText);
      expect(minute()).toHaveTextContent("30");
      expect(zone(container)).toHaveTextContent(`${timeZone} (${offset})`);
      unmount();
    }
  });
});
