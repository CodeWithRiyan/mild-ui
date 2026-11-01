import { describe, expect, it } from "vitest";
import {
  addTokens,
  removeLastToken,
  removeTokenAt,
  splitTokens,
  tagsKeyAction,
  toggleToken,
} from "./tags";

describe("splitTokens", () => {
  it("splits on every separator, trims and drops empty pieces", () => {
    expect(splitTokens(" a, b ;; c ", [",", ";"])).toEqual(["a", "b", "c"]);
  });

  it("treats the whole text as one token without separators", () => {
    expect(splitTokens("a, b", [])).toEqual(["a, b"]);
    expect(splitTokens("   ", [])).toEqual([]);
  });

  it("splits on newlines and tabs when asked", () => {
    expect(splitTokens("a\nb\tc", ["\n", "\t"])).toEqual(["a", "b", "c"]);
  });
});

describe("addTokens", () => {
  it("appends new tokens in order", () => {
    expect(addTokens(["a"], ["b", "c"])).toEqual({ values: ["a", "b", "c"], rejected: [] });
  });

  it("rejects duplicates by default, and reports them", () => {
    const result = addTokens(["a"], ["a", "b", "b"]);
    expect(result.values).toEqual(["a", "b"]);
    expect(result.rejected).toEqual([
      { token: "a", reason: "duplicate" },
      { token: "b", reason: "duplicate" },
    ]);
  });

  it("allows duplicates when asked", () => {
    expect(addTokens(["a"], ["a"], { allowDuplicates: true }).values).toEqual(["a", "a"]);
  });

  it("stops at max and reports what did not fit", () => {
    const result = addTokens(["a"], ["b", "c", "d"], { max: 2 });
    expect(result.values).toEqual(["a", "b"]);
    expect(result.rejected).toEqual([
      { token: "c", reason: "max" },
      { token: "d", reason: "max" },
    ]);
  });

  it("rejects tokens the validator refuses", () => {
    const result = addTokens([], ["ok", "bad"], { validate: (token) => token !== "bad" });
    expect(result.values).toEqual(["ok"]);
    expect(result.rejected).toEqual([{ token: "bad", reason: "invalid" }]);
  });

  it("ignores blank tokens without reporting them", () => {
    expect(addTokens(["a"], ["  ", ""])).toEqual({ values: ["a"], rejected: [] });
  });

  it("trims tokens before comparing", () => {
    expect(addTokens(["a"], [" a "]).rejected).toEqual([{ token: "a", reason: "duplicate" }]);
  });

  it("does not change the input list", () => {
    const values = ["a"];
    addTokens(values, ["b"]);
    expect(values).toEqual(["a"]);
  });
});

describe("removing tokens", () => {
  it("removes the last token", () => {
    expect(removeLastToken(["a", "b"])).toEqual(["a"]);
    expect(removeLastToken([])).toEqual([]);
  });

  it("removes the token at an index and ignores indexes out of range", () => {
    expect(removeTokenAt(["a", "b", "c"], 1)).toEqual(["a", "c"]);
    expect(removeTokenAt(["a"], 5)).toEqual(["a"]);
    expect(removeTokenAt(["a"], -1)).toEqual(["a"]);
  });
});

describe("toggleToken", () => {
  it("adds a missing token and removes a present one", () => {
    expect(toggleToken(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleToken(["a", "b"], "a")).toEqual(["b"]);
  });

  it("refuses to add past max but still removes", () => {
    expect(toggleToken(["a", "b"], "c", 2)).toEqual(["a", "b"]);
    expect(toggleToken(["a", "b"], "a", 2)).toEqual(["b"]);
  });
});

describe("tagsKeyAction", () => {
  const base = { text: "", hasTokens: true };

  it("commits typed text on Enter and on a separator key", () => {
    expect(tagsKeyAction({ ...base, key: "Enter", text: "a" }, [","])).toBe("commit");
    expect(tagsKeyAction({ ...base, key: ",", text: "a" }, [","])).toBe("commit");
  });

  it("leaves Enter and separators alone when nothing is typed", () => {
    expect(tagsKeyAction({ ...base, key: "Enter", text: "  " }, [","])).toBe("none");
    expect(tagsKeyAction({ ...base, key: ",", text: "" }, [","])).toBe("none");
  });

  it("removes the last token on Backspace in an empty field", () => {
    expect(tagsKeyAction({ ...base, key: "Backspace" }, [])).toBe("remove-last");
  });

  it("keeps Backspace as editing when text is typed or no token exists", () => {
    expect(tagsKeyAction({ ...base, key: "Backspace", text: "a" }, [])).toBe("none");
    expect(tagsKeyAction({ key: "Backspace", text: "", hasTokens: false }, [])).toBe("none");
  });

  it("ignores keys while an input method is composing", () => {
    expect(tagsKeyAction({ ...base, key: "Enter", text: "a", isComposing: true }, [])).toBe("none");
  });

  it("treats other keys as typing", () => {
    expect(tagsKeyAction({ ...base, key: "a", text: "a" }, [","])).toBe("none");
  });
});
