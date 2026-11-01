import { describe, expect, it } from "vitest";
import { createFileItem, DEFAULT_FILE_LABELS } from "./file-upload";

const file = (name: string) => new File(["x"], name, { type: "text/plain" });

describe("DEFAULT_FILE_LABELS.rejection", () => {
  it("names the file and the reason for each rejection code", () => {
    const { rejection } = DEFAULT_FILE_LABELS;
    expect(rejection({ file: file("a.txt"), code: "type" }, {})).toBe(
      "a.txt: file type not allowed",
    );
    expect(rejection({ file: file("a.txt"), code: "size" }, { maxSize: 2048 })).toBe(
      "a.txt: larger than 2 KB",
    );
    expect(rejection({ file: file("a.txt"), code: "count" }, { maxFiles: 3 })).toBe(
      "a.txt: too many files (up to 3)",
    );
  });

  it("falls back to zero and one when the rule leaves the limit out", () => {
    const { rejection } = DEFAULT_FILE_LABELS;
    expect(rejection({ file: file("a.txt"), code: "size" }, {})).toBe("a.txt: larger than 0 B");
    expect(rejection({ file: file("a.txt"), code: "count" }, {})).toBe(
      "a.txt: too many files (up to 1)",
    );
  });
});

describe("createFileItem", () => {
  it("describes the file and gives every item its own id", () => {
    const first = createFileItem(file("a.txt"));
    const second = createFileItem(file("a.txt"));
    expect(first).toMatchObject({ name: "a.txt", size: 1, type: "text/plain", status: "pending" });
    expect(first.id).not.toBe(second.id);
  });
});
