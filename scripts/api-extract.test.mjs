import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = JSON.parse(readFileSync(join(root, "api-extractor.base.json"), "utf8"));

describe("API lock configuration", () => {
  it("locks only the public variant, so @beta declarations stay out of the report", () => {
    assert.deepEqual(base.apiReport.reportVariants, ["public"]);
  });
});
