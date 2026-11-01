import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TransferList } from "./TransferList";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { TransferListItem } from "../../types";

const items: TransferListItem[] = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Bravo", disabled: true },
  { id: "c", label: "Charlie" },
  { id: "d", label: "Delta" },
];

const source = () => screen.getByRole("listbox", { name: "Available" });
const target = () => screen.getByRole("listbox", { name: "Selected" });
const option = (name: string) => screen.getByRole("option", { name });
const labels = (list: HTMLElement) =>
  within(list)
    .queryAllByRole("option")
    .map((o) => o.textContent);

describe("TransferList", () => {
  it("forwards its ref and passes attributes through", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TransferList ref={ref} items={items} data-testid="tl" className="extra" />);
    expect(ref.current).toBe(screen.getByTestId("tl"));
    expect(ref.current).toHaveClass("extra", "mild-transfer-list");
  });

  it("picks items with a click and moves them to the target", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TransferList items={items} onChange={onChange} />);
    await user.click(option("Charlie"));
    await user.click(option("Alpha"));
    expect(screen.getByText("2 of 4 selected")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move selected to Selected" }));
    expect(onChange).toHaveBeenCalledWith(["a", "c"]);
    expect(labels(target())).toEqual(["Alpha", "Charlie"]);
    expect(labels(source())).toEqual(["Bravo", "Delta"]);
    expect(screen.getByText("2 items moved to Selected")).toBeInTheDocument();
  });

  it("moves everything that can move, back and forth, leaving disabled items", async () => {
    const user = userEvent.setup();
    render(<TransferList items={items} />);
    await user.click(screen.getByRole("button", { name: "Move all to Selected" }));
    expect(labels(target())).toEqual(["Alpha", "Charlie", "Delta"]);
    expect(labels(source())).toEqual(["Bravo"]);
    await user.click(screen.getByRole("button", { name: "Move all to Available" }));
    expect(labels(target())).toEqual([]);
    expect(screen.getByText("3 items moved to Available")).toBeInTheDocument();
  });

  it("moves picked items from the target back", async () => {
    const user = userEvent.setup();
    render(<TransferList items={items} defaultValue={["a", "d"]} />);
    await user.click(option("Delta"));
    await user.click(screen.getByRole("button", { name: "Move selected to Available" }));
    expect(labels(target())).toEqual(["Alpha"]);
    expect(screen.getByText("1 item moved to Available")).toBeInTheDocument();
  });

  it("follows a controlled value", () => {
    const { rerender } = render(<TransferList items={items} value={["a"]} />);
    expect(labels(target())).toEqual(["Alpha"]);
    rerender(<TransferList items={items} value={["c", "d"]} />);
    expect(labels(target())).toEqual(["Charlie", "Delta"]);
  });

  it("a disabled item cannot be picked, and a disabled list cannot be used", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<TransferList items={items} />);
    await user.click(option("Bravo"));
    expect(option("Bravo")).toHaveAttribute("aria-selected", "false");
    rerender(<TransferList items={items} disabled />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    await user.click(option("Alpha"));
    expect(option("Alpha")).toHaveAttribute("aria-selected", "false");
  });

  it("search narrows a list, and Move all moves only what matches", async () => {
    const user = userEvent.setup();
    render(<TransferList items={items} searchable />);
    await user.type(screen.getByRole("searchbox", { name: "Search Available" }), "cha");
    expect(labels(source())).toEqual(["Charlie"]);
    await user.click(screen.getByRole("button", { name: "Move all to Selected" }));
    expect(labels(target())).toEqual(["Charlie"]);
  });

  it("keyboard: Arrow keys, Home and End move focus and skip disabled items", async () => {
    const user = userEvent.setup();
    render(<TransferList items={items} />);
    await user.tab();
    expect(option("Alpha")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(option("Charlie")).toHaveFocus();
    expect(option("Charlie")).toHaveAttribute("tabindex", "0");
    expect(option("Alpha")).toHaveAttribute("tabindex", "-1");
    await user.keyboard("{End}");
    expect(option("Delta")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(option("Delta")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(option("Alpha")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(option("Alpha")).toHaveFocus();
  });

  it("keyboard: Space picks, Ctrl+A picks all, Enter moves the focused item", async () => {
    const user = userEvent.setup();
    render(<TransferList items={items} />);
    await user.tab();
    await user.keyboard(" ");
    expect(option("Alpha")).toHaveAttribute("aria-selected", "true");
    await user.keyboard(" ");
    expect(option("Alpha")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Control>}a{/Control}");
    expect(option("Delta")).toHaveAttribute("aria-selected", "true");
    expect(option("Bravo")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Enter}");
    expect(labels(target())).toEqual(["Alpha"]);
    await user.keyboard("x");
    expect(labels(target())).toEqual(["Alpha"]);
  });

  it("uses custom titles and labels", () => {
    render(
      <TransferList
        items={items}
        sourceTitle="Tim"
        targetTitle="Admin"
        label="Peran"
        getMoveLabel={(title) => `Pindahkan ke ${title}`}
        getCountText={(picked, total) => `${picked}/${total}`}
      />,
    );
    expect(screen.getByRole("group", { name: "Peran" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pindahkan ke Admin" })).toBeInTheDocument();
    expect(screen.getByText("0/4")).toBeInTheDocument();
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<TransferList items={[]} />);
    expect(screen.getByText("No items")).toBeInTheDocument();
    rerender(<TransferList items={items} loading />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(<TransferList items={items} error onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

itHasNoSeriousAxeViolations("TransferList", () => (
  <TransferList items={items} defaultValue={["c"]} searchable />
));
