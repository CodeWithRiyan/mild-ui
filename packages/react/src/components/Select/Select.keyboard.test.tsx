import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select";

const options = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada", disabled: true },
  { value: "mx", label: "Mexico" },
  { value: "ma", label: "Morocco" },
];
const highlighted = (name: string) =>
  expect(screen.getByRole("option", { name })).toHaveAttribute("data-highlighted");

async function openWith(key: string) {
  const user = userEvent.setup();
  render(<Select options={options} aria-label="Country" />);
  await user.tab();
  await user.keyboard(key);
  return user;
}

// WAI-ARIA APG select-only combobox.
describe("Select keyboard (APG select-only combobox)", () => {
  it("Tab moves focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Select options={options} aria-label="Country" />);
    await user.tab();
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it.each(["{Enter}", " ", "{ArrowDown}", "{ArrowUp}"])("%s opens the listbox", async (key) => {
    await openWith(key);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
  });

  it("ArrowDown moves to the next enabled option", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    highlighted("Mexico");
  });

  it("ArrowUp moves to the previous enabled option", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("{End}{ArrowUp}");
    highlighted("Mexico");
  });

  it("Home moves to the first option", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("{End}{Home}");
    highlighted("United States");
  });

  it("End moves to the last option", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("{End}");
    highlighted("Morocco");
  });

  it("typing a character jumps to the matching option", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("m");
    highlighted("Mexico");
  });

  it("typing more characters narrows the match (typeahead buffer)", async () => {
    const user = await openWith("{Enter}");
    await user.keyboard("mo");
    highlighted("Morocco");
  });

  it("Enter selects the highlighted option and closes", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Select options={options} aria-label="Country" onChange={onChange} />);
    await user.tab();
    await user.keyboard("{Enter}{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("mx");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("Space selects the highlighted option and closes", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Select options={options} aria-label="Country" onChange={onChange} />);
    await user.tab();
    await user.keyboard("{Enter}{ArrowDown}{ArrowDown} ");
    expect(onChange).toHaveBeenCalledWith("mx");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("Escape closes without changing the value and returns focus to the trigger", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Select options={options} aria-label="Country" onChange={onChange} />);
    await user.tab();
    await user.keyboard("{Enter}{ArrowDown}{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toHaveFocus();
  });
});
