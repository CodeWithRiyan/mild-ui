import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./Calendar";

const base = { defaultMonth: new Date(2024, 2, 13), today: new Date(2024, 2, 13), locale: "id-ID" };
const day = (name: string) => screen.getByRole("button", { name });

// WAI-ARIA APG date picker grid: one tab stop; arrows move by day and week; PageUp/PageDown by
// month; Home/End to the ends of the week; Enter and Space pick the focused day.
describe("Calendar keyboard (APG date picker grid)", () => {
  async function focusGrid() {
    const user = userEvent.setup();
    render(<Calendar {...base} />);
    day("Rabu, 13 Maret 2024").focus();
    return user;
  }

  it("Tab reaches the focused day in one stop and leaves the grid in the next", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Calendar {...base} />
        <button type="button">After</button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Bulan sebelumnya" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Bulan berikutnya" })).toHaveFocus();
    await user.tab();
    expect(day("Rabu, 13 Maret 2024")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it.each([
    ["{ArrowRight}", "Kamis, 14 Maret 2024"],
    ["{ArrowLeft}", "Selasa, 12 Maret 2024"],
    ["{ArrowDown}", "Rabu, 20 Maret 2024"],
    ["{ArrowUp}", "Rabu, 6 Maret 2024"],
    ["{Home}", "Senin, 11 Maret 2024"],
    ["{End}", "Minggu, 17 Maret 2024"],
    ["{PageDown}", "Sabtu, 13 April 2024"],
    ["{PageUp}", "Selasa, 13 Februari 2024"],
    ["{Shift>}{PageDown}{/Shift}", "Kamis, 13 Maret 2025"],
    ["{Shift>}{PageUp}{/Shift}", "Senin, 13 Maret 2023"],
  ])("%s moves focus to %s", async (key, expected) => {
    const user = await focusGrid();
    await user.keyboard(key);
    expect(day(expected)).toHaveFocus();
  });

  it("keeps a single tab stop while the focus moves", async () => {
    const user = await focusGrid();
    await user.keyboard("{ArrowRight}");
    expect(day("Kamis, 14 Maret 2024")).toHaveAttribute("tabindex", "0");
    expect(day("Rabu, 13 Maret 2024")).toHaveAttribute("tabindex", "-1");
  });

  it("changes the visible month when focus crosses into the next one", async () => {
    const user = userEvent.setup();
    render(<Calendar {...base} defaultMonth={new Date(2024, 2, 31)} />);
    day("Minggu, 31 Maret 2024").focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("grid", { name: "April 2024" })).toBeInTheDocument();
    expect(day("Senin, 1 April 2024")).toHaveFocus();
  });

  it.each(["{Enter}", " "])("%j picks the focused day once", async (key) => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar {...base} onValueChange={onValueChange} />);
    day("Rabu, 13 Maret 2024").focus();
    await user.keyboard(key);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(day("Rabu, 13 Maret 2024")).toHaveAttribute("data-selected");
  });

  it("stops at min and max", async () => {
    const user = userEvent.setup();
    render(<Calendar {...base} min={new Date(2024, 2, 10)} max={new Date(2024, 2, 20)} />);
    day("Rabu, 13 Maret 2024").focus();
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(day("Minggu, 10 Maret 2024")).toHaveFocus();
    await user.keyboard("{PageDown}");
    expect(day("Rabu, 20 Maret 2024")).toHaveFocus();
  });

  it("flips the horizontal arrows in a right-to-left calendar", async () => {
    const user = userEvent.setup();
    render(<Calendar {...base} dir="rtl" />);
    day("Rabu, 13 Maret 2024").focus();
    await user.keyboard("{ArrowRight}");
    expect(day("Selasa, 12 Maret 2024")).toHaveFocus();
  });

  it("leaves other keys alone", async () => {
    const user = await focusGrid();
    await user.keyboard("a");
    expect(day("Rabu, 13 Maret 2024")).toHaveFocus();
  });
});
