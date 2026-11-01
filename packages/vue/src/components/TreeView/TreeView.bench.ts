import { h } from "vue";
import { cleanup, render } from "@testing-library/vue";
import { bench, describe } from "vitest";
import { TreeView } from "./index";

const ROW_COUNT = 10_000;
const nodes = Array.from({ length: ROW_COUNT }, (_, index) => ({
  id: String(index),
  label: `Node ${index}`,
}));

describe("TreeView at 10,000 rows", () => {
  bench("TreeView virtualized initial render, 10,000 rows", () => {
    render(h(TreeView, { nodes, label: "Nodes", virtualized: true, height: 440 }));
    cleanup();
  });
});
