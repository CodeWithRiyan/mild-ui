import { bench, describe } from "vitest";
import { computeVirtualWindow } from "./virtual-list";
import { flattenTree, type TreeNodeLike } from "./tree";

const ROOTS = 100;
const BRANCHES = 10;
const LEAVES = 9;

// 100 roots x 10 branches x 9 leaves + their parents = 10,000 nodes.
const nodes: TreeNodeLike[] = Array.from({ length: ROOTS }, (_, root) => ({
  id: `r${root}`,
  label: `Root ${root}`,
  children: Array.from({ length: BRANCHES }, (_, branch) => ({
    id: `r${root}b${branch}`,
    label: `Branch ${branch}`,
    children: Array.from({ length: LEAVES }, (_, leaf) => ({
      id: `r${root}b${branch}l${leaf}`,
      label: `Leaf ${leaf}`,
    })),
  })),
}));
const expandedAll = nodes.flatMap((root) => [
  root.id,
  ...(root.children ?? []).map((branch) => branch.id),
]);

describe("tree at 10,000 rows", () => {
  bench("flattenTree, everything expanded", () => {
    flattenTree(nodes, expandedAll);
  });

  bench("flattenTree, only the roots open", () => {
    flattenTree(
      nodes,
      nodes.map((root) => root.id),
    );
  });

  bench("computeVirtualWindow x 10,000 scroll positions", () => {
    for (let offset = 0; offset < 10_000; offset++) {
      computeVirtualWindow({
        count: 10_000,
        itemSize: 32,
        viewportSize: 320,
        scrollOffset: offset * 32,
      });
    }
  });
});
