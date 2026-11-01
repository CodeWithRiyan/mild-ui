// Locates elements and checks the framework-agnostic expectations of @mild-ui/test-cases.
import { within } from "@testing-library/dom";
import { expect } from "vitest";
import type { CaseExpectation, CaseQuery, RenderCase } from "@mild-ui/test-cases";

function locate(container: HTMLElement, query: CaseQuery | undefined): HTMLElement {
  if (query?.role) {
    return within(container).getByRole(query.role, query.name ? { name: query.name } : undefined);
  }
  if (query?.selector) {
    const found = container.querySelector<HTMLElement>(query.selector);
    if (!found) throw new Error(`No element matches selector "${query.selector}"`);
    return found;
  }
  const first = container.firstElementChild;
  if (!(first instanceof HTMLElement)) throw new Error("Nothing was rendered");
  return first;
}

function assertExpectation(element: HTMLElement, expected: CaseExpectation): void {
  for (const name of expected.classes ?? []) expect(element).toHaveClass(name);
  for (const name of expected.absentClasses ?? []) expect(element).not.toHaveClass(name);
  for (const [attribute, value] of Object.entries(expected.attributes ?? {})) {
    expect(element).toHaveAttribute(attribute, value);
  }
  for (const attribute of expected.absentAttributes ?? []) {
    expect(element).not.toHaveAttribute(attribute);
  }
  if (expected.text !== undefined) expect(element).toHaveTextContent(expected.text);
}

/** Asserts one shared case against the rendered `container`. */
export function assertCase(container: HTMLElement, testCase: RenderCase): void {
  const element = locate(container, testCase.query);
  if (testCase.expected) assertExpectation(element, testCase.expected);
  for (const part of testCase.parts ?? []) {
    const { query, ...expectation } = part;
    assertExpectation(locate(container, query), expectation);
  }
}
