import { h, nextTick } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { treeViewCases } from "@mild-ui/test-cases/tree-view";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { TreeView, type TreeViewNode, type TreeViewProps } from "./index";

runComponentCases(treeViewCases, (c) => h(TreeView, caseProps<TreeViewProps>(c)));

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
  it("passes attributes and classes to the root and the name to the tree", () => {
    render(h(TreeView, { nodes, class: "extra", "data-testid": "tree", "aria-label": "Project" }));
    expect(screen.getByTestId("tree")).toHaveClass("extra", "mild-tree-view");
    expect(screen.getByRole("tree", { name: "Project" })).toBeInTheDocument();
  });

  it("names the tree with aria-labelledby", () => {
    render(() => [
      h("h2", { id: "heading" }, "Docs"),
      h(TreeView, { nodes, "aria-labelledby": "heading" }),
    ]);
    expect(screen.getByRole("tree", { name: "Docs" })).toBeInTheDocument();
  });

  it("Tab enters the tree on one row and leaves it again", async () => {
    const user = userEvent.setup();
    render(() => [
      h(TreeView, { nodes, label: "Files" }),
      h("button", { type: "button" }, "after"),
    ]);
    await user.tab();
    expect(item("src")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
  });

  it("ArrowDown and ArrowUp move between visible rows and skip disabled ones", async () => {
    const user = userEvent.setup();
    render(h(TreeView, { nodes, label: "Files" }));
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
    render(h(TreeView, { nodes, label: "Files" }));
    await user.tab();
    await user.keyboard("{End}");
    expect(item("README.md")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("src")).toHaveFocus();
  });

  it("ArrowRight opens a parent, then moves into it; ArrowLeft closes, then goes back", async () => {
    const user = userEvent.setup();
    const { emitted } = render(h(TreeView, { nodes, label: "Files" }));
    await user.tab();
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).toBeNull();
    await user.keyboard("{ArrowRight}");
    expect(item("src")).toHaveAttribute("aria-expanded", "true");
    expect(emitted("update:expanded")).toEqual([[["src"]]]);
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
    const { emitted } = render(h(TreeView, { nodes, label: "Files" }));
    await user.tab();
    await user.keyboard("{Enter}");
    expect(item("src")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowDown}{ }");
    expect(emitted("update:selected").at(-1)).toEqual([["readme"]]);
    expect(item("src")).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Enter}");
    expect(emitted("update:selected").at(-1)).toEqual([[]]);
  });

  it("multiple mode keeps several rows selected", async () => {
    const user = userEvent.setup();
    render(h(TreeView, { nodes, label: "Files", selectionMode: "multiple" }));
    await user.click(item("src"));
    await user.click(item("README.md"));
    expect(item("src")).toHaveAttribute("aria-selected", "true");
    expect(item("README.md")).toHaveAttribute("aria-selected", "true");
  });

  it("* opens every sibling parent", async () => {
    const user = userEvent.setup();
    render(
      h(TreeView, {
        nodes: [
          { id: "a", label: "A", children: [{ id: "a1", label: "A1" }] },
          { id: "b", label: "B", children: [{ id: "b1", label: "B1" }] },
        ],
        label: "Files",
      }),
    );
    await user.tab();
    await user.keyboard("*");
    expect(item("A")).toHaveAttribute("aria-expanded", "true");
    expect(item("B")).toHaveAttribute("aria-expanded", "true");
  });

  it("typing a label jumps to it, and a repeated letter cycles", async () => {
    const user = userEvent.setup();
    render(h(TreeView, { nodes, label: "Files" }));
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

  it("the chevron closes an open parent again", async () => {
    const user = userEvent.setup();
    const { container } = render(h(TreeView, { nodes, label: "Files", defaultExpanded: ["src"] }));
    await user.click(container.querySelector(".mild-tree-view__toggle svg") as SVGElement);
    expect(item("src")).toHaveAttribute("aria-expanded", "false");
  });

  it("a click selects the row; the chevron toggles it without selecting", async () => {
    const user = userEvent.setup();
    const { container } = render(h(TreeView, { nodes, label: "Files" }));
    await user.click(container.querySelector(".mild-tree-view__toggle svg") as SVGElement);
    expect(item("src")).toHaveAttribute("aria-expanded", "true");
    expect(item("src")).toHaveAttribute("aria-selected", "false");
    await user.click(item("App.tsx"));
    expect(item("App.tsx")).toHaveAttribute("aria-selected", "true");
    await user.click(item("docs"));
    expect(item("docs")).not.toHaveAttribute("aria-selected");
  });

  it("a disabled parent cannot be opened by its chevron, and a leaf has none to click", async () => {
    const user = userEvent.setup();
    const { container } = render(
      h(TreeView, {
        nodes: [
          { id: "locked", label: "Locked", disabled: true, children: [{ id: "x", label: "X" }] },
          { id: "leaf", label: "Leaf" },
        ],
        label: "Files",
      }),
    );
    await user.click(container.querySelector(".mild-tree-view__toggle svg") as SVGElement);
    expect(item("Locked")).toHaveAttribute("aria-expanded", "false");
    await user.click(container.querySelectorAll(".mild-tree-view__toggle")[1]);
    expect(item("Leaf")).not.toHaveAttribute("aria-expanded");
  });

  it("follows controlled expanded and selected values", async () => {
    const { rerender } = render(h(TreeView, { nodes, label: "Files", expanded: [], selected: [] }));
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).toBeNull();
    await rerender({ expanded: ["src"], selected: ["app"] });
    expect(item("App.tsx")).toHaveAttribute("aria-selected", "true");
  });

  it("renders custom row content through the node slot", () => {
    render(
      h(
        TreeView,
        { nodes, label: "Files" },
        { node: ({ node }: { node: TreeViewNode }) => h("b", `# ${node.label}`) },
      ),
    );
    expect(item("# src")).toBeInTheDocument();
  });

  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(h(TreeView, { nodes: [], label: "Files" }));
    expect(screen.getByText("No items")).toBeInTheDocument();
    await rerender({ nodes, loading: true });
    expect(screen.getByRole("status")).toBeInTheDocument();
    await rerender({ loading: false, error: true, onRetry });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("slots replace the states", () => {
    render(h(TreeView, { nodes, label: "Files", error: true }, { error: () => h("p", "Custom") }));
    expect(screen.getByText("Custom")).toBeInTheDocument();
    render(h(TreeView, { nodes: [], label: "Files" }, { empty: () => h("p", "Nothing") }));
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    render(
      h(TreeView, { nodes, label: "Files", loading: true }, { loading: () => h("p", "Wait") }),
    );
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

const manyNodes: TreeViewNode[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `n${index}`,
  label: `Node ${index}`,
}));

describe("TreeView (virtualized, 10,000 rows)", () => {
  const renderTree = () =>
    render(
      h(TreeView, {
        nodes: manyNodes,
        label: "Nodes",
        virtualized: true,
        height: 96,
        rowHeight: 32,
        overscan: 1,
      }),
    );

  it("survives the tree being replaced by a state while a focus move is pending", async () => {
    const user = userEvent.setup();
    const { rerender } = renderTree();
    await user.tab();
    await user.keyboard("{End}");
    await rerender({ loading: true });
    expect(screen.queryByRole("tree")).toBeNull();
  });

  it("keys pressed on the tree itself, not on a row, do nothing", async () => {
    renderTree();
    await fireEvent.scroll(screen.getByRole("tree"), { target: { scrollTop: 32 * 5000 } });
    await fireEvent.keyDown(screen.getByRole("tree"), { key: "ArrowDown" });
    expect(screen.getAllByRole("treeitem").length).toBeLessThan(10);
  });

  it("renders only the rows in view plus the overscan", () => {
    renderTree();
    expect(screen.getAllByRole("treeitem").length).toBeLessThan(10);
    expect(item("Node 0")).toHaveAttribute("aria-setsize", "10000");
  });

  it("scrolling swaps the rows and keeps the position announced", async () => {
    renderTree();
    await fireEvent.scroll(screen.getByRole("tree"), { target: { scrollTop: 32 * 5000 } });
    expect(screen.queryByRole("treeitem", { name: "Node 0" })).toBeNull();
    expect(item("Node 5000")).toHaveAttribute("aria-posinset", "5001");
  });

  it("End scrolls the last row into view and focuses it", async () => {
    const user = userEvent.setup();
    renderTree();
    await user.tab();
    await user.keyboard("{End}");
    await nextTick();
    expect(item("Node 9999")).toHaveFocus();
    expect(screen.getByRole("tree").scrollTop).toBeGreaterThan(0);
  });

  it("the tree itself takes the tab stop while the focused row is scrolled away, then hands focus back", async () => {
    const user = userEvent.setup();
    renderTree();
    await user.tab();
    await fireEvent.scroll(screen.getByRole("tree"), { target: { scrollTop: 32 * 5000 } });
    expect(screen.getByRole("tree")).toHaveAttribute("tabindex", "0");
    screen.getByRole("tree").focus();
    await nextTick();
    expect(item("Node 0")).toHaveFocus();
  });
});

itHasNoSeriousAxeViolations("TreeView", () =>
  h(TreeView, { nodes, label: "Files", defaultExpanded: ["src", "lib"], defaultSelected: ["app"] }),
);
itHasNoSeriousAxeViolations("TreeView virtualized", () =>
  h(TreeView, { nodes: manyNodes, label: "Nodes", virtualized: true, height: 96 }),
);
