import { Comment, Fragment, Text, createVNode, h } from "vue";
import { describe, expect, it } from "vitest";
import { elementOf, onlyChild } from "./slotTrigger";

describe("onlyChild", () => {
  it("flattens fragments and ignores comments and whitespace", () => {
    const button = h("button");
    const children = [
      createVNode(Comment, null, "note"),
      createVNode(Text, null, "  "),
      createVNode(Fragment, null, [button]),
    ];
    expect(onlyChild(children, "Thing")).toBe(button);
  });

  it("ignores non-vnode children and fails with the owner's name for zero or many", () => {
    expect(() => onlyChild(["text"], "Thing")).toThrow("<Thing> expects exactly one trigger");
    expect(() => onlyChild([h("a"), h("b")], "Thing")).toThrow(/exactly one/);
  });
});

describe("elementOf", () => {
  it("reads elements and component instances, and rejects anything else", () => {
    const element = document.createElement("div");
    expect(elementOf(element)).toBe(element);
    expect(elementOf({ $el: element } as never)).toBe(element);
    expect(elementOf({ $el: document.createTextNode("x") } as never)).toBeNull();
    expect(elementOf(null)).toBeNull();
    expect(elementOf(document.createElementNS("http://www.w3.org/2000/svg", "svg"))).toBeNull();
  });
});
