import { describe, expect, it } from "vitest";
import { filterItems, moveIds, selectableIds, splitItems, toggleId } from "./transfer-list";

const items = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Bravo", disabled: true },
  { id: "c", label: "Charlie" },
  { id: "d", label: "Delta" },
];

describe("splitItems", () => {
  it("keeps the original order in both lists and ignores unknown ids", () => {
    const { source, target } = splitItems(items, ["d", "a", "zzz"]);
    expect(source.map((item) => item.id)).toEqual(["b", "c"]);
    expect(target.map((item) => item.id)).toEqual(["a", "d"]);
  });
});

describe("moveIds", () => {
  it("moves ids to the target and back, skipping disabled items", () => {
    expect(moveIds(items, ["a"], ["c", "b"], "toTarget")).toEqual(["a", "c"]);
    expect(moveIds(items, ["a", "c"], ["a"], "toSource")).toEqual(["c"]);
  });

  it("only moves ids that sit on the side they leave", () => {
    expect(moveIds(items, ["a"], ["a"], "toTarget")).toEqual(["a"]);
    expect(moveIds(items, ["a"], ["c"], "toSource")).toEqual(["a"]);
  });
});

describe("selectableIds / toggleId", () => {
  it("lists the ids a person can pick", () => {
    expect(selectableIds(items)).toEqual(["a", "c", "d"]);
  });

  it("adds and removes an id without mutating the input", () => {
    const selected = ["a"];
    expect(toggleId(selected, "c")).toEqual(["a", "c"]);
    expect(toggleId(selected, "a")).toEqual([]);
    expect(selected).toEqual(["a"]);
  });
});

describe("filterItems", () => {
  it("matches the label ignoring case and accents, and an empty query keeps all", () => {
    expect(filterItems(items, "ALP").map((item) => item.id)).toEqual(["a"]);
    expect(filterItems([{ id: "x", label: "Café" }], "cafe")).toHaveLength(1);
    expect(filterItems(items, "  ")).toHaveLength(4);
  });
});
