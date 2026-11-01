import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { bench, describe } from "vitest";
import { TreeView } from "./TreeView";

const ROW_COUNT = 10_000;
const nodes = Array.from({ length: ROW_COUNT }, (_, index) => ({
  id: String(index),
  label: `Node ${index}`,
}));

describe("TreeView at 10,000 rows", () => {
  bench("TreeView virtualized initial render, 10,000 rows", () => {
    render(<TreeView nodes={nodes} label="Nodes" virtualized height={440} />);
    cleanup();
  });
});
