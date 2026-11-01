import { describe, expect, it } from "vitest";
import {
  applyTreeAction,
  createTypeahead,
  isTypeaheadKey,
  flattenTree,
  findTypeaheadMatch,
  siblingIds,
  toggleId,
  treeKeyAction,
  type TreeNodeLike,
} from "./tree";

const nodes: TreeNodeLike[] = [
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

describe("flattenTree", () => {
  it("lists only the rows under expanded parents with level, position and size", () => {
    const rows = flattenTree(nodes, ["src"]);
    expect(rows.map((row) => row.id)).toEqual(["src", "app", "lib", "docs", "readme"]);
    expect(rows[1]).toMatchObject({ level: 2, posInSet: 1, setSize: 2, parentId: "src" });
    expect(rows[0]).toMatchObject({ level: 1, posInSet: 1, setSize: 3, expanded: true });
    expect(rows[2]).toMatchObject({ hasChildren: true, expanded: false });
  });

  it("starts collapsed and follows nested expansion", () => {
    expect(flattenTree(nodes, []).map((row) => row.id)).toEqual(["src", "docs", "readme"]);
    expect(flattenTree(nodes, ["src", "lib"]).map((row) => row.id)).toContain("util");
  });

  it("returns nothing for no nodes", () => {
    expect(flattenTree([], [])).toEqual([]);
  });
});

describe("treeKeyAction", () => {
  const rows = flattenTree(nodes, ["src", "lib"]);
  const at = (id: string) => rows.findIndex((row) => row.id === id);
  const press = (key: string, id: string) => treeKeyAction(key, rows, at(id));

  it("ArrowDown and ArrowUp move focus and skip disabled rows", () => {
    expect(press("ArrowDown", "util")).toEqual({ type: "focus", index: at("readme") });
    expect(press("ArrowUp", "readme")).toEqual({ type: "focus", index: at("util") });
    expect(press("ArrowUp", "src")).toBeNull();
    expect(press("ArrowDown", "readme")).toBeNull();
  });

  it("Home and End go to the first and last enabled row", () => {
    expect(press("Home", "util")).toEqual({ type: "focus", index: 0 });
    expect(press("End", "src")).toEqual({ type: "focus", index: at("readme") });
  });

  it("ArrowRight expands a closed parent, then enters it; a leaf does nothing", () => {
    const collapsed = flattenTree(nodes, []);
    expect(treeKeyAction("ArrowRight", collapsed, 0)).toEqual({ type: "expand", id: "src" });
    expect(press("ArrowRight", "src")).toEqual({ type: "focus", index: at("app") });
    expect(press("ArrowRight", "app")).toBeNull();
  });

  it("ArrowLeft collapses an open parent, then leaves to the parent; a root does nothing", () => {
    expect(press("ArrowLeft", "src")).toEqual({ type: "collapse", id: "src" });
    expect(press("ArrowLeft", "app")).toEqual({ type: "focus", index: at("src") });
    expect(press("ArrowLeft", "readme")).toBeNull();
  });

  it("Enter and Space activate, * opens the siblings, other keys are ignored", () => {
    expect(press("Enter", "app")).toEqual({ type: "select", id: "app" });
    expect(press(" ", "app")).toEqual({ type: "select", id: "app" });
    expect(press("*", "src")).toEqual({ type: "expandSiblings", id: "src" });
    expect(press("x", "src")).toBeNull();
    expect(treeKeyAction("Enter", rows, -1)).toBeNull();
  });

  it("does not select or expand a disabled row", () => {
    expect(press("Enter", "docs")).toBeNull();
  });
});

describe("siblingIds / findTypeaheadMatch / toggleId", () => {
  const rows = flattenTree(nodes, ["src"]);

  it("lists the expandable siblings on the same level", () => {
    expect(siblingIds(rows, "src")).toEqual(["src"]);
    expect(siblingIds(rows, "app")).toEqual(["lib"]);
  });

  it("finds the next label that starts with the typed text, wrapping around", () => {
    expect(findTypeaheadMatch(rows, 0, "r")).toBe(rows.findIndex((row) => row.id === "readme"));
    expect(findTypeaheadMatch(rows, 4, "s")).toBe(0);
    expect(findTypeaheadMatch(rows, 0, "zz")).toBe(-1);
    expect(findTypeaheadMatch(rows, 0, "")).toBe(-1);
  });

  it("toggles an id without mutating", () => {
    const input = ["a"];
    expect(toggleId(input, "b")).toEqual(["a", "b"]);
    expect(toggleId(input, "a")).toEqual([]);
    expect(input).toEqual(["a"]);
  });
});

describe("applyTreeAction", () => {
  const rows = flattenTree(nodes, ["src"]);
  const state = { expanded: ["src"], selected: [] as string[], multiple: false };

  it("expands, collapses and reports focus without touching the input", () => {
    expect(applyTreeAction({ type: "expand", id: "lib" }, rows, state).expanded).toEqual([
      "src",
      "lib",
    ]);
    expect(applyTreeAction({ type: "collapse", id: "src" }, rows, state).expanded).toEqual([]);
    expect(applyTreeAction({ type: "focus", index: 1 }, rows, state).focusId).toBe("app");
    expect(applyTreeAction({ type: "focus", index: 99 }, rows, state).focusId).toBeNull();
    expect(state.expanded).toEqual(["src"]);
  });

  it("single selection replaces and a second activation clears; multiple toggles", () => {
    const picked = applyTreeAction({ type: "select", id: "app" }, rows, state);
    expect(picked.selected).toEqual(["app"]);
    const other = applyTreeAction({ type: "select", id: "readme" }, rows, {
      ...state,
      selected: picked.selected,
    });
    expect(other.selected).toEqual(["readme"]);
    expect(
      applyTreeAction({ type: "select", id: "app" }, rows, { ...state, selected: ["app"] })
        .selected,
    ).toEqual([]);
    const multi = { ...state, multiple: true, selected: ["app"] };
    expect(applyTreeAction({ type: "select", id: "readme" }, rows, multi).selected).toEqual([
      "app",
      "readme",
    ]);
  });

  it("expandSiblings opens each closed sibling once", () => {
    const closed = { ...state, expanded: [] as string[] };
    const all = flattenTree(nodes, []);
    expect(applyTreeAction({ type: "expandSiblings", id: "src" }, all, closed).expanded).toEqual([
      "src",
    ]);
    expect(applyTreeAction({ type: "expandSiblings", id: "src" }, rows, state).expanded).toEqual([
      "src",
    ]);
  });
});

describe("createTypeahead / isTypeaheadKey", () => {
  it("joins quick keys and starts over after a pause", () => {
    let time = 1000;
    const typeahead = createTypeahead(() => time);
    expect(typeahead.push("r")).toBe("r");
    time += 200;
    expect(typeahead.push("e")).toBe("re");
    time += 800;
    expect(typeahead.push("d")).toBe("d");
  });

  it("accepts plain characters only", () => {
    const base = { ctrlKey: false, metaKey: false, altKey: false };
    expect(isTypeaheadKey({ key: "a", ...base })).toBe(true);
    expect(isTypeaheadKey({ key: " ", ...base })).toBe(false);
    expect(isTypeaheadKey({ key: "*", ...base })).toBe(false);
    expect(isTypeaheadKey({ key: "Enter", ...base })).toBe(false);
    expect(isTypeaheadKey({ key: "a", ...base, ctrlKey: true })).toBe(false);
  });
});
