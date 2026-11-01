import { describe, expect, it } from "vitest";
import { sortValueOf } from "./table";

describe("sortValueOf", () => {
  const row = { name: "Ada", age: 36 };

  it("reads the column key from the row", () => {
    expect(sortValueOf({ key: "name", header: "Name" }, row)).toBe("Ada");
  });

  it("prefers the column's sortValue", () => {
    expect(sortValueOf({ key: "name", header: "Name", sortValue: (r) => r.age }, row)).toBe(36);
  });
});
