// packages/test-cases/src/keyboard.test.ts
// Sanity checks on the keyboard contracts (src/keyboard/<name>.keys.ts): one file per component,
// named after it, exported from the index, and every step checks something. Whether every
// interactive component has a contract is checked by the framework suites, which render them.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ComponentCases, ComponentKeyboard, KeyExpectation } from "./types";
import * as catalogue from "./index";

const exported = Object.values(catalogue) as unknown[];
const CONTRACTS = exported.filter(
  (value): value is ComponentKeyboard =>
    typeof value === "object" && value !== null && "scenarios" in value,
);
const COMPONENTS = new Set(
  exported
    .filter(
      (value): value is ComponentCases =>
        typeof value === "object" && value !== null && "cases" in value,
    )
    .map((c) => c.component),
);

const KEYS =
  /^(Shift\+|Control\+|Meta\+)?(Tab|Enter|Space|Escape|Arrow(Up|Down|Left|Right)|Home|End|ContextMenu|PageUp|PageDown|Backspace|Delete|.)$/;

/** "ToggleGroup" -> "toggle-group" */
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

function checksSomething(e: KeyExpectation): boolean {
  return Boolean(e.focus || e.activeDescendant || e.state?.length || e.calls || e.lastCall);
}

const files = readdirSync(join(dirname(fileURLToPath(import.meta.url)), "keyboard"))
  .filter((file) => file.endsWith(".keys.ts"))
  .sort();

describe("keyboard contracts", () => {
  it("one exported contract per src/keyboard/<name>.keys.ts, named after its component", () => {
    expect(CONTRACTS.map((c) => `${kebab(c.component)}.keys.ts`).sort()).toEqual(files);
  });

  describe.each(CONTRACTS.map((c) => [c.component, c] as const))("%s", (_name, contract) => {
    it("names a component that has shared cases", () => {
      expect(COMPONENTS.has(contract.component)).toBe(true);
    });

    it("has uniquely named scenarios", () => {
      const names = contract.scenarios.map((s) => s.name);
      expect(names.length).toBeGreaterThan(0);
      expect(new Set(names).size).toBe(names.length);
    });

    it("every scenario starts outside the component and every step checks something", () => {
      for (const scenario of contract.scenarios) {
        expect(scenario.steps.length, scenario.name).toBeGreaterThan(0);
        expect(scenario.steps[0]!.from, `${scenario.name}: first step`).toBeDefined();
        for (const step of scenario.steps) {
          expect(step.key, scenario.name).toMatch(KEYS);
          expect(checksSomething(step.expect), `${scenario.name}: ${step.key}`).toBe(true);
        }
      }
    });
  });
});
