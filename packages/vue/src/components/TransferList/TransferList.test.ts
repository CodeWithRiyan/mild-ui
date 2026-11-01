import { h } from "vue";
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { transferListCases } from "@mild-ui/test-cases/transfer-list";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { TransferList, type TransferListItem, type TransferListProps } from "./index";

runComponentCases(transferListCases, (c) => h(TransferList, caseProps<TransferListProps>(c)));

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
    .map((o) => o.textContent?.trim());

describe("TransferList", () => {
  it("passes attributes and classes through to the root", () => {
    render(h(TransferList, { items, class: "extra", "data-testid": "tl" }));
    expect(screen.getByTestId("tl")).toHaveClass("extra", "mild-transfer-list");
  });

  it("picks items with a click and moves them to the target", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { emitted } = render(h(TransferList, { items, onChange }));
    await user.click(option("Charlie"));
    await user.click(option("Alpha"));
    expect(screen.getByText("2 of 4 selected")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Move selected to Selected" }));
    expect(onChange).toHaveBeenCalledWith(["a", "c"]);
    expect(emitted("update:modelValue")).toEqual([[["a", "c"]]]);
    expect(labels(target())).toEqual(["Alpha", "Charlie"]);
    expect(labels(source())).toEqual(["Bravo", "Delta"]);
    expect(screen.getByText("2 items moved to Selected")).toBeInTheDocument();
  });

  it("moves everything that can move, back and forth, leaving disabled items", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items }));
    await user.click(screen.getByRole("button", { name: "Move all to Selected" }));
    expect(labels(target())).toEqual(["Alpha", "Charlie", "Delta"]);
    expect(labels(source())).toEqual(["Bravo"]);
    await user.click(screen.getByRole("button", { name: "Move all to Available" }));
    expect(labels(target())).toEqual([]);
    expect(screen.getByText("3 items moved to Available")).toBeInTheDocument();
  });

  it("moves picked items from the target back", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items, defaultValue: ["a", "d"] }));
    await user.click(option("Delta"));
    await user.click(screen.getByRole("button", { name: "Move selected to Available" }));
    expect(labels(target())).toEqual(["Alpha"]);
    expect(screen.getByText("1 item moved to Available")).toBeInTheDocument();
  });

  it("follows a controlled value", async () => {
    const { rerender } = render(h(TransferList, { items, modelValue: ["a"] }));
    expect(labels(target())).toEqual(["Alpha"]);
    await rerender({ modelValue: ["c", "d"] });
    expect(labels(target())).toEqual(["Charlie", "Delta"]);
  });

  it("a disabled item cannot be picked, and a disabled list cannot be used", async () => {
    const user = userEvent.setup();
    const { rerender } = render(h(TransferList, { items }));
    await user.click(option("Bravo"));
    expect(option("Bravo")).toHaveAttribute("aria-selected", "false");
    await rerender({ disabled: true });
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
    await user.click(option("Alpha"));
    expect(option("Alpha")).toHaveAttribute("aria-selected", "false");
  });

  it("search narrows a list, and Move all moves only what matches", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items, searchable: true }));
    await user.type(screen.getByRole("searchbox", { name: "Search Available" }), "cha");
    expect(labels(source())).toEqual(["Charlie"]);
    await user.click(screen.getByRole("button", { name: "Move all to Selected" }));
    expect(labels(target())).toEqual(["Charlie"]);
  });

  it("the target list can be searched and picked from too", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items, defaultValue: ["a", "c", "d"], searchable: true }));
    await user.type(screen.getByRole("searchbox", { name: "Search Selected" }), "del");
    expect(labels(target())).toEqual(["Delta"]);
    await user.click(option("Delta"));
    expect(option("Delta")).toHaveAttribute("aria-selected", "true");
  });

  it("Enter on an item of the target list moves it back", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items, defaultValue: ["a"] }));
    option("Alpha").focus();
    await user.keyboard("{Enter}");
    expect(labels(target())).toEqual([]);
  });

  it("keyboard: Arrow keys, Home and End move focus and skip disabled items", async () => {
    const user = userEvent.setup();
    render(h(TransferList, { items }));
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
    render(h(TransferList, { items }));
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
      h(TransferList, {
        items,
        sourceTitle: "Tim",
        targetTitle: "Admin",
        label: "Peran",
        getMoveLabel: (title: string) => `Pindahkan ke ${title}`,
        getCountText: (picked: number, total: number) => `${picked}/${total}`,
      }),
    );
    expect(screen.getByRole("group", { name: "Peran" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pindahkan ke Admin" })).toBeInTheDocument();
    expect(screen.getByText("0/4")).toBeInTheDocument();
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(h(TransferList, { items: [] }));
    expect(screen.getByText("No items")).toBeInTheDocument();
    await rerender({ items, loading: true });
    expect(screen.getByRole("status")).toBeInTheDocument();
    await rerender({ loading: false, error: true, onRetry });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("slots replace the states", () => {
    render(h(TransferList, { items, error: true }, { error: () => h("p", "Custom") }));
    expect(screen.getByText("Custom")).toBeInTheDocument();
    render(h(TransferList, { items: [] }, { empty: () => h("p", "Nothing") }));
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    render(h(TransferList, { items, loading: true }, { loading: () => h("p", "Wait") }));
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("TransferList", () =>
  h(TransferList, { items, defaultValue: ["c"], searchable: true }),
);
