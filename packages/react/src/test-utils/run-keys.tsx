// packages/react/src/test-utils/run-keys.tsx
// Runs the shared keyboard contracts of @mild-ui/test-cases (src/keyboard/<name>.keys.ts)
// against a React render: each scenario is rendered like a shared case (case-renderers.tsx),
// then every step puts focus where it says, presses the key with @testing-library/user-event
// (real key sequences: keydown, keypress, keyup, and the click a browser adds for Enter/Space on
// a button) and checks where focus went and what changed. The Vue runner
// (packages/vue/src/test-utils/run-keys.ts) is the same, so both frameworks keep one contract.
import * as React from "react";
import { act, render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type {
  ComponentKeyboard,
  KeyStep,
  KeyTarget,
  KeyboardScenario,
  RenderCase,
} from "@mild-ui/test-cases";

type ElementFactory = (testCase: RenderCase) => React.ReactElement;

/** Every element matching a target, in the document (portals included). */
function matches(target: KeyTarget): HTMLElement[] {
  if (target.role) {
    const options = target.name ? { name: target.name } : undefined;
    return within(document.body).queryAllByRole(target.role, options);
  }
  if (target.selector) return [...document.body.querySelectorAll<HTMLElement>(target.selector)];
  throw new Error("A key target needs a role or a selector");
}

export function locateTarget(target: KeyTarget): HTMLElement {
  const found = matches(target)[target.index ?? 0];
  if (!found) throw new Error(`No element for ${JSON.stringify(target)}`);
  return found;
}

/** "Shift+Tab" -> user-event's keyboard syntax. */
async function press(user: ReturnType<typeof userEvent.setup>, key: string): Promise<void> {
  if (key === "Tab") return user.tab();
  if (key === "Shift+Tab") return user.tab({ shift: true });
  if (key === "Space") return user.keyboard("[Space]");
  const modified = /^(Control|Meta)\+(.+)$/.exec(key);
  if (modified) return user.keyboard(`{${modified[1]}>}${modified[2]}{/${modified[1]}}`);
  if (key.length === 1) return user.keyboard(key);
  return user.keyboard(`{${key}}`);
}

const describeElement = (element: Element | null) =>
  element === null
    ? "nothing"
    : `<${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""} role=${element.getAttribute("role")}> "${element.textContent?.trim().slice(0, 40)}"`;

function checkStep(step: KeyStep, index: number, spies: Record<string, ReturnType<typeof vi.fn>>) {
  const where = `step ${index + 1} (${step.key})`;
  const { focus, activeDescendant, state, calls, lastCall } = step.expect;
  if (focus === "body") {
    expect(document.activeElement, `${where}: focus leaves the component`).toBe(document.body);
  } else if (focus) {
    const expected = locateTarget(focus);
    expect(
      document.activeElement,
      `${where}: focus on ${describeElement(expected)}, not ${describeElement(document.activeElement)}`,
    ).toBe(expected);
  }
  if (activeDescendant) {
    const owner = locateTarget(activeDescendant.owner);
    const target = locateTarget(activeDescendant.target);
    expect(owner.getAttribute("aria-activedescendant"), `${where}: active descendant`).toBe(
      target.id,
    );
  }
  for (const expected of state ?? []) {
    const element = locateTarget(expected);
    for (const [attribute, value] of Object.entries(expected.attributes ?? {})) {
      expect(
        element.getAttribute(attribute),
        `${where}: ${attribute} of ${describeElement(element)}`,
      ).toBe(value);
    }
    if (expected.text !== undefined) {
      expect(element.textContent?.trim(), `${where}: text`).toBe(expected.text);
    }
    if (expected.value !== undefined) {
      expect((element as HTMLInputElement).value, `${where}: value`).toBe(expected.value);
    }
  }
  for (const [handler, count] of Object.entries(calls ?? {})) {
    expect(spies[handler], `${where}: ${handler} calls`).toHaveBeenCalledTimes(count);
  }
  for (const [handler, argument] of Object.entries(lastCall ?? {})) {
    expect(spies[handler], `${where}: ${handler} argument`).toHaveBeenLastCalledWith(argument);
  }
}

/** Registers one `it` per scenario of the component's keyboard contract. */
export function runKeyboardScenarios(
  keyboard: ComponentKeyboard,
  createElement: ElementFactory,
): void {
  describe(`${keyboard.component} keyboard (shared contract from @mild-ui/test-cases)`, () => {
    it.each(keyboard.scenarios)("$name", async (scenario: KeyboardScenario) => {
      const user = userEvent.setup();
      const spies: Record<string, ReturnType<typeof vi.fn>> = {};
      for (const handler of scenario.handlers ?? []) spies[handler] = vi.fn();
      render(createElement({ ...scenario, props: { ...scenario.props, ...spies } }));
      await act(async () => {});

      for (const [index, step] of scenario.steps.entries()) {
        if (step.from === "start") {
          (document.activeElement as HTMLElement | null)?.blur();
        } else if (step.from) {
          const element = locateTarget(step.from);
          await act(async () => element.focus());
        }
        await press(user, step.key);
        await act(async () => {});
        checkStep(step, index, spies);
      }
    });
  });
}
