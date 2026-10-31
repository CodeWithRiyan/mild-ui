import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ToggleGroup, ToggleGroupItem } from "./ToggleGroup";

function renderGroup(props: React.ComponentProps<typeof ToggleGroup> = {}) {
  return render(
    <>
      <ToggleGroup aria-label="Format" {...props}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
        <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
      </ToggleGroup>
      <button type="button">After</button>
    </>,
  );
}
const item = (name: string) => screen.getByRole("button", { name });
const pressed = () =>
  ["Bold", "Italic", "Underline"].map((name) => item(name).getAttribute("aria-pressed"));

describe("ToggleGroup keyboard (APG toolbar / toggle button pattern)", () => {
  it("Tab enters the group on the first item and leaves it on the next Tab", async () => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    expect(item("Bold")).toHaveFocus();
    await user.tab();
    expect(item("After")).toHaveFocus();
  });

  it.each(["ArrowRight", "ArrowDown"])("%s moves focus to the next item", async (key) => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    await user.keyboard(`{${key}}`);
    expect(item("Italic")).toHaveFocus();
  });

  it.each(["ArrowLeft", "ArrowUp"])("%s moves focus to the previous item", async (key) => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    await user.keyboard("{End}");
    await user.keyboard(`{${key}}`);
    expect(item("Italic")).toHaveFocus();
  });

  it("ArrowRight wraps from the last item to the first", async () => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    await user.keyboard("{End}{ArrowRight}");
    expect(item("Bold")).toHaveFocus();
  });

  it("ArrowLeft wraps from the first item to the last", async () => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(item("Underline")).toHaveFocus();
  });

  it("Home and End jump to the first and last item", async () => {
    const user = userEvent.setup();
    renderGroup();
    await user.tab();
    await user.keyboard("{End}");
    expect(item("Underline")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("Bold")).toHaveFocus();
  });

  it("Enter and Space press the focused item (single replaces the pressed one)", async () => {
    const user = userEvent.setup();
    renderGroup({ type: "single" });
    await user.tab();
    await user.keyboard("{Enter}");
    expect(pressed()).toEqual(["true", "false", "false"]);
    await user.keyboard("{ArrowRight} ");
    expect(pressed()).toEqual(["false", "true", "false"]);
  });

  it("multiple: Space presses several items independently", async () => {
    const user = userEvent.setup();
    renderGroup({ type: "multiple" });
    await user.tab();
    await user.keyboard(" {ArrowRight}{ArrowRight}{Enter}");
    expect(pressed()).toEqual(["true", "false", "true"]);
    await user.keyboard(" ");
    expect(pressed()).toEqual(["true", "false", "false"]);
  });
});
