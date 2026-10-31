import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Radio } from "./Radio";

const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Bravo" },
  { value: "c", label: "Charlie" },
];
const radio = (name: string) => screen.getByRole("radio", { name });

// WAI-ARIA APG radio group: Tab enters on the checked (or first) radio, arrows move and check.
describe("Radio keyboard (APG radio group pattern)", () => {
  it("Tab enters the group on the first radio when none is checked", async () => {
    const user = userEvent.setup();
    render(<Radio items={items} />);
    await user.tab();
    expect(radio("Alpha")).toHaveFocus();
  });

  it("Tab enters the group on the checked radio", async () => {
    const user = userEvent.setup();
    render(<Radio items={items} defaultValue="b" />);
    await user.tab();
    expect(radio("Bravo")).toHaveFocus();
  });

  it("Space checks the focused radio", async () => {
    const user = userEvent.setup();
    render(<Radio items={items} />);
    await user.tab();
    await user.keyboard(" ");
    expect(radio("Alpha")).toBeChecked();
  });

  it.each(["ArrowRight", "ArrowDown"])("%s moves to and checks the next radio", async (key) => {
    const user = userEvent.setup();
    render(<Radio items={items} defaultValue="a" />);
    await user.tab();
    await user.keyboard(`{${key}}`);
    expect(radio("Bravo")).toHaveFocus();
    expect(radio("Bravo")).toBeChecked();
  });

  it.each(["ArrowLeft", "ArrowUp"])("%s moves to and checks the previous radio", async (key) => {
    const user = userEvent.setup();
    render(<Radio items={items} defaultValue="b" />);
    await user.tab();
    await user.keyboard(`{${key}}`);
    expect(radio("Alpha")).toHaveFocus();
    expect(radio("Alpha")).toBeChecked();
  });

  it("ArrowDown wraps from the last radio to the first", async () => {
    const user = userEvent.setup();
    render(<Radio items={items} defaultValue="c" />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(radio("Alpha")).toBeChecked();
  });

  it("ArrowUp wraps from the first radio to the last", async () => {
    const user = userEvent.setup();
    render(<Radio items={items} defaultValue="a" />);
    await user.tab();
    await user.keyboard("{ArrowUp}");
    expect(radio("Charlie")).toBeChecked();
  });

  it("Tab leaves the group in one step", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Radio items={items} defaultValue="a" />
        <button type="button">Next</button>
      </>,
    );
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });
});
