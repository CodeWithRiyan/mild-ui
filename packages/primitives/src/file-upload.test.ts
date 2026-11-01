import { describe, expect, it } from "vitest";
import { formatFileSize, matchesAccept, validateFiles, type FileLike } from "./file-upload";

const file = (name: string, type: string, size = 100): FileLike => ({ name, type, size });

describe("matchesAccept", () => {
  it("accepts everything without a rule", () => {
    expect(matchesAccept(file("a.bin", ""), undefined)).toBe(true);
    expect(matchesAccept(file("a.bin", ""), "  ")).toBe(true);
  });

  it("matches exact MIME types, wildcards and extensions", () => {
    const rule = "image/png, audio/*, .pdf";
    expect(matchesAccept(file("a.png", "image/png"), rule)).toBe(true);
    expect(matchesAccept(file("a.jpg", "image/jpeg"), rule)).toBe(false);
    expect(matchesAccept(file("a.mp3", "audio/mpeg"), rule)).toBe(true);
    expect(matchesAccept(file("REPORT.PDF", ""), rule)).toBe(true);
    expect(matchesAccept(file("a.txt", "text/plain"), rule)).toBe(false);
  });

  it("does not let a bare extension match the middle of a name", () => {
    expect(matchesAccept(file("pdf", ""), ".pdf")).toBe(false);
    expect(matchesAccept(file("a.pdf.exe", ""), ".pdf")).toBe(false);
  });
});

describe("validateFiles", () => {
  it("accepts files that pass every rule", () => {
    const files = [file("a.png", "image/png"), file("b.png", "image/png")];
    const result = validateFiles(files, { accept: "image/*", maxSize: 1000 });
    expect(result.accepted).toEqual(files);
    expect(result.rejected).toEqual([]);
  });

  it("rejects by type and by size with the matching code", () => {
    const text = file("a.txt", "text/plain");
    const big = file("b.png", "image/png", 5000);
    const result = validateFiles([text, big], { accept: "image/*", maxSize: 1000 });
    expect(result.accepted).toEqual([]);
    expect(result.rejected).toEqual([
      { file: text, code: "type" },
      { file: big, code: "size" },
    ]);
  });

  it("rejects the files beyond maxFiles, counting the ones already held", () => {
    const files = [file("1", ""), file("2", ""), file("3", "")];
    const result = validateFiles(files, { maxFiles: 2 }, 1);
    expect(result.accepted).toEqual([files[0]]);
    expect(result.rejected).toEqual([
      { file: files[1], code: "count" },
      { file: files[2], code: "count" },
    ]);
  });

  it("keeps only the first file when multiple is false", () => {
    const files = [file("1", ""), file("2", "")];
    const result = validateFiles(files, { multiple: false });
    expect(result.accepted).toEqual([files[0]]);
    expect(result.rejected).toEqual([{ file: files[1], code: "count" }]);
  });

  it("reports a type problem before a size problem", () => {
    const both = file("a.txt", "text/plain", 5000);
    expect(validateFiles([both], { accept: "image/*", maxSize: 1 }).rejected[0]?.code).toBe("type");
  });

  it("accepts an empty selection", () => {
    expect(validateFiles([], { accept: "image/*" })).toEqual({ accepted: [], rejected: [] });
  });
});

describe("formatFileSize", () => {
  it("scales through B, KB, MB and GB", () => {
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1024)).toBe("1 KB");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5 MB");
    expect(formatFileSize(3 * 1024 ** 3)).toBe("3 GB");
  });

  it("formats the number for the locale", () => {
    expect(formatFileSize(1536, "id-ID")).toBe("1,5 KB");
  });

  it("treats a negative or non-finite size as zero", () => {
    expect(formatFileSize(-4)).toBe("0 B");
    expect(formatFileSize(Number.NaN)).toBe("0 B");
  });
});
