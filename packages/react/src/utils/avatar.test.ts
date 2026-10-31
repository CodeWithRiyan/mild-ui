import { describe, expect, it } from "vitest";
import { getInitials } from "./avatar";

describe("getInitials", () => {
  it("uses the first letter of a single name", () => {
    expect(getInitials("Plato")).toBe("P");
  });

  it("uses the first and last name for longer names, uppercased", () => {
    expect(getInitials("ada lovelace")).toBe("AL");
    expect(getInitials("Ludwig van Beethoven")).toBe("LB");
  });

  it("ignores surrounding and repeated whitespace", () => {
    expect(getInitials("  Ada    Lovelace  ")).toBe("AL");
  });

  it("returns an empty string for a missing or blank name", () => {
    expect(getInitials(undefined)).toBe("");
    expect(getInitials("")).toBe("");
    expect(getInitials("   ")).toBe("");
  });
});
