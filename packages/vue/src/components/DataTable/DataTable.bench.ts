import { h } from "vue";
import { cleanup, render } from "@testing-library/vue";
import { bench, describe } from "vitest";
import { DataTable } from "./index";
import { VirtualList } from "../VirtualList";

const ITEM_COUNT = 10_000;
const columns = [
  { key: "name", header: "Name", sortable: true },
  { key: "age", header: "Age", numeric: true, sortable: true },
];
const rows = Array.from({ length: ITEM_COUNT }, (_, index) => ({
  id: String(index),
  name: `Person ${index}`,
  age: index % 90,
}));
const items = rows.map((row) => row.name);

describe("DataTable and VirtualList at 10,000 rows", () => {
  bench("DataTable virtualized initial render, 10,000 rows", () => {
    render(h(DataTable, { columns, rows, virtualized: true, height: 440 }));
    cleanup();
  });

  bench("VirtualList initial render, 10,000 items", () => {
    render(h(VirtualList, { items, height: 440 }));
    cleanup();
  });
});
