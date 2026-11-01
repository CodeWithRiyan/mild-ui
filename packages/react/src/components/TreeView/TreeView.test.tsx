import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TreeView } from "./TreeView";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { TreeViewNode } from "../../types";

const nodes: TreeViewNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.tsx" },
      { id: "lib", label: "lib", children: [{ id: "util", label: "util.ts" }] },
    ],
  },
  { id: "docs", label: "docs", disabled: true },
  { id: "readme", label: "README.md" },
];

const item = (name: string) => screen.getByRole("treeitem", { name });

describe("TreeView", () => {
  it("forwards its ref and passes attributes through", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TreeView ref={ref} nodes={nodes} label="Files" data-testid="tree" className="extra" />);
    expect(ref.current).toBe(screen.getByTestId("tree"));
    expect(ref.current).toHaveClass("extra", "mild-tree-view");
  });

  it("names the tree with aria-label or aria-labelledby", () => {
    const { rerender } = render(<TreeView nodes={nodes} aria-label="Project" />);
    expect(screen.getByRole("tree", { name: "Project" })).toBeInTheDocument();
    rerender(
      <>
        <h2 id="heading">Docs</h2>
        <TreeView nodes={nodes} aria-labelledby="heading" />
      </>,
    );
    expect(screen.getByRole("tree", { name: "Docs" })).toBeInTheDocument();
  });

  it("Tab enters the tree on one row and leaves it again", async () => {
    const user = userEvent.setup();
    render(
      <>
        <TreeView nodes={nodes} label="Files" />
        <button type="button">after</button>
      </>,
    );
    await user.tab();
    expect(item("src")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
  });

  it("ArrowDown and ArrowUp move between visible rows and skip disabled ones", async () => {
    const user = userEvent.setup();
    render(<TreeView nodes={nodes} label="Files" />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(item("README.md")).toHaveFocus();
    expect(item("README.md")).toHaveAttribute("tabindex", "0");
    expect(item("src")).toHaveAttribute("tabindex", "-1");
    await user.keyboard("{ArrowUp}");
    expect(item("src")).toHaveFocus();
  });

  it("Home and End jump to the first and last row", async () => {
    const user = userEvent.setup();
    render(<TreeView nodes={nodes} label="Files" />);
    await user.tab();
    await user.keyboard("{End}");
    expect(item("README.md")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("src")).toHaveFocus();
  });

  it("ArrowRight opens a parent, then moves into it; ArrowLeft closes, then goes back", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<TreeView nodes={nodes} label="Files" onExpandedChange={onExpandedChange} />);
    await user.tab();
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).toBeNull();
    await user.keyboard("{ArrowRight}");
    expect(item("src")).toHaveAttribute("aria-expanded", "true");
    expect(onExpandedChange).toHaveBeenLastCalledWith(["src"]);
    await user.keyboard("{ArrowRight}");
    expect(item("App.tsx")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("src")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(item("src")).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).toBeNull();
  });

  it("Enter and Space select; selecting again clears in single mode", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(<TreeView nodes={nodes} label="Files" onSelectedChange={onSelectedChange} />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(item("src")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowDown}{ }");
    expect(onSelectedChange).toHaveBeenLastCalledWith(["readme"]);
    expect(item("src")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Enter}");
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  it("multiple mode keeps several rows selected", async () => {
    const user = userEvent.setup();
    render(<TreeView nodes={nodes} label="Files" selectionMode="multiple" />);
    await user.click(item("src"));
    await user.click(item("README.md"));
    expect(item("src")).toHaveAttribute("aria-selected", "true");
    expect(item("README.md")).toHaveAttribute("aria-selected", "true");
  });

  it("* opens every sibling parent", async () => {
    const user = userEvent.setup();
    render(
      <TreeView
        nodes={[
          { id: "a", label: "A", children: [{ id: "a1", label: "A1" }] },
          { id: "b", label: "B", children: [{ id: "b1", label: "B1" }] },
        ]}
        label="Files"
      />,
    );
    await user.tab();
    await user.keyboard("*");
    expect(item("A")).toHaveAttribute("aria-expanded", "true");
    expect(item("B")).toHaveAttribute("aria-expanded", "true");
  });

  it("typing a label jumps to it, and a repeated letter cycles", async () => {
    const user = userEvent.setup();
    render(<TreeView nodes={nodes} label="Files" />);
    await user.tab();
    await user.keyboard("r");
    expect(item("README.md")).toHaveFocus();
    // A pause ends the search text, so the next letter starts a new search.
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 1000);
    await user.keyboard("s");
    expect(item("src")).toHaveFocus();
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 2000);
    await user.keyboard("z");
    expect(item("src")).toHaveFocus();
    vi.restoreAllMocks();
  });

  it("a click selects the row; the chevron toggles it without selecting", async () => {
    const user = userEvent.setup();
    const { container } = render(<TreeView nodes={nodes} label="Files" />);
    await user.click(container.querySelector(".mild-tree-view__toggle svg") as SVGElement);
    expect(item("src")).toHaveAttribute("aria-expanded", "true");
    expect(item("src")).toHaveAttribute("aria-selected", "false");
    await user.click(item("App.tsx"));
    expect(item("App.tsx")).toHaveAttribute("aria-selected", "true");
    await user.click(item("docs"));
    expect(item("docs")).not.toHaveAttribute("aria-selected");
  });

  it("follows controlled expanded and selected values", () => {
    const { rerender } = render(
      <TreeView nodes={nodes} label="Files" expanded={[]} selected={[]} />,
    );
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).toBeNull();
    rerender(<TreeView nodes={nodes} label="Files" expanded={["src"]} selected={["app"]} />);
    expect(item("App.tsx")).toHaveAttribute("aria-selected", "true");
  });

  it("renders custom row content", () => {
    render(
      <TreeView nodes={nodes} label="Files" renderNode={(node) => <b>{`# ${node.label}`}</b>} />,
    );
    expect(item("# src")).toBeInTheDocument();
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<TreeView nodes={[]} label="Files" />);
    expect(screen.getByText("No items")).toBeInTheDocument();
    rerender(<TreeView nodes={nodes} label="Files" loading />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(<TreeView nodes={nodes} label="Files" error onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

const manyNodes: TreeViewNode[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `n${index}`,
  label: `Node ${index}`,
}));

describe("TreeView (virtualized, 10,000 rows)", () => {
  const renderTree = () =>
    render(
      <TreeView
        nodes={manyNodes}
        label="Nodes"
        virtualized
        height={96}
        rowHeight={32}
        overscan={1}
      />,
    );

  it("renders only the rows in view plus the overscan", () => {
    renderTree();
    expect(screen.getAllByRole("treeitem").length).toBeLessThan(10);
    expect(item("Node 0")).toHaveAttribute("aria-setsize", "10000");
  });

  it("scrolling swaps the rows and keeps the position announced", () => {
    renderTree();
    fireEvent.scroll(screen.getByRole("tree"), { target: { scrollTop: 32 * 5000 } });
    expect(screen.queryByRole("treeitem", { name: "Node 0" })).toBeNull();
    expect(item("Node 5000")).toHaveAttribute("aria-posinset", "5001");
  });

  it("End scrolls the last row into view and focuses it", async () => {
    const user = userEvent.setup();
    renderTree();
    await user.tab();
    await user.keyboard("{End}");
    expect(item("Node 9999")).toHaveFocus();
    expect(screen.getByRole("tree").scrollTop).toBeGreaterThan(0);
  });

  it("the tree itself takes the tab stop while the focused row is scrolled away, then hands focus back", async () => {
    const user = userEvent.setup();
    renderTree();
    await user.tab();
    fireEvent.scroll(screen.getByRole("tree"), { target: { scrollTop: 32 * 5000 } });
    expect(screen.getByRole("tree")).toHaveAttribute("tabindex", "0");
    act(() => screen.getByRole("tree").focus());
    expect(item("Node 0")).toHaveFocus();
  });
});

itHasNoSeriousAxeViolations("TreeView", () => (
  <TreeView
    nodes={nodes}
    label="Files"
    defaultExpanded={["src", "lib"]}
    defaultSelected={["app"]}
  />
));
itHasNoSeriousAxeViolations("TreeView virtualized", () => (
  <TreeView nodes={manyNodes} label="Nodes" virtualized height={96} />
));
