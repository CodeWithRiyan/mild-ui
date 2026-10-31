import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./SegmentedControl";

const items = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];
const segment = (name: string) => screen.getByRole("radio", { name });

async function setup(defaultValue?: string) {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(
    <SegmentedControl
      items={items}
      aria-label="Range"
      defaultValue={defaultValue}
      onValueChange={onValueChange}
    />,
  );
  await user.tab();
  return { user, onValueChange };
}

// A segmented control is an APG radio group: Tab, Space and the four arrows (APG has no Home/End).
describe("SegmentedControl keyboard (APG radio group pattern)", () => {
  it("Tab enters on the first segment when nothing is selected", async () => {
    await setup();
    expect(segment("Day")).toHaveFocus();
  });

  it("Tab enters on the selected segment", async () => {
    await setup("week");
    expect(segment("Week")).toHaveFocus();
  });

  it("Space selects the focused segment", async () => {
    const { user, onValueChange } = await setup();
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenCalledWith("day");
    expect(segment("Day")).toBeChecked();
  });

  it.each(["ArrowRight", "ArrowDown"])("%s selects the next segment", async (key) => {
    const { user } = await setup("day");
    await user.keyboard(`{${key}}`);
    expect(segment("Week")).toHaveFocus();
    expect(segment("Week")).toBeChecked();
  });

  it.each(["ArrowLeft", "ArrowUp"])("%s selects the previous segment", async (key) => {
    const { user } = await setup("week");
    await user.keyboard(`{${key}}`);
    expect(segment("Day")).toHaveFocus();
    expect(segment("Day")).toBeChecked();
  });

  it("ArrowRight wraps from the last segment to the first", async () => {
    const { user } = await setup("month");
    await user.keyboard("{ArrowRight}");
    expect(segment("Day")).toBeChecked();
  });

  it("ArrowLeft wraps from the first segment to the last", async () => {
    const { user } = await setup("day");
    await user.keyboard("{ArrowLeft}");
    expect(segment("Month")).toBeChecked();
  });
});
