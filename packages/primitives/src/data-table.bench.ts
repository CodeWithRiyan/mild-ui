import { bench, describe } from "vitest";
import { computeVirtualWindow } from "./virtual-list";
import { sortRows } from "./data-table";

const ITEM_COUNT = 10_000;
const rows = Array.from({ length: ITEM_COUNT }, (_, index) => ({
  id: index,
  name: `Person ${(index * 7919) % ITEM_COUNT}`,
  age: (index * 31) % 90,
}));
const columns = [{ key: "name" }, { key: "age" }];

describe("data table at 10,000 rows", () => {
  bench("sortRows by name x 10,000", () => {
    sortRows(rows, columns, { key: "name", direction: "ascending" });
  });

  bench("sortRows by age x 10,000", () => {
    sortRows(rows, columns, { key: "age", direction: "descending" });
  });

  bench("computeVirtualWindow x 10,000 scroll positions", () => {
    for (let offset = 0; offset < ITEM_COUNT; offset++) {
      computeVirtualWindow({
        count: ITEM_COUNT,
        itemSize: 44,
        viewportSize: 440,
        scrollOffset: offset * 44,
      });
    }
  });
});
