// packages/test-cases/src/types.ts
// Framework-agnostic description of a rendered-component expectation.
// The framework packages (react today, vue later) provide a tiny runner that
// renders the component with `props` and asserts `expected` against the DOM.

/** How the runner locates a DOM element. */
export interface CaseQuery {
  /** ARIA role, e.g. "button", "switch", "radiogroup". */
  role?: string;
  /** Accessible name used together with `role`. */
  name?: string;
  /** CSS selector fallback for elements without a useful role. */
  selector?: string;
}

/** Assertions against a single located element. */
export interface CaseExpectation {
  /** Class names that must be present. */
  classes?: string[];
  /** Class names that must NOT be present. */
  absentClasses?: string[];
  /** Attributes with their exact expected values. */
  attributes?: Record<string, string>;
  /** Attributes that must NOT be present. */
  absentAttributes?: string[];
  /** Exact text content (`textContent`-based, testing-library semantics). */
  text?: string;
  /** The `value` of a form control (what a user sees in a text field). */
  value?: string;
}

/** Extra element to check inside the same render (e.g. a radio item, a toggle button). */
export interface CasePart extends CaseExpectation {
  query: CaseQuery;
}

/** One prop combination for one component. */
export interface RenderCase {
  /** Unique, human-readable case id; used as the test name. */
  name: string;
  /** Props passed straight to the component. */
  props: Record<string, unknown>;
  /** Child text, for components that render children. */
  children?: string;
  /** How to find the main element (defaults to the container's first element). */
  query?: CaseQuery;
  /** Assertions on the main element. */
  expected?: CaseExpectation;
  /** Additional elements to assert within the same render. */
  parts?: CasePart[];
}

/** All shared cases for one component. */
export interface ComponentCases {
  /** Component export name, e.g. "Button". */
  component: string;
  cases: RenderCase[];
}

// ---------------------------------------------------------------------------------------------
// Keyboard contracts (src/keyboard/<name>.keys.ts)
// ---------------------------------------------------------------------------------------------

/** An element of a keyboard scenario: a case query, plus which match when several match. */
export interface KeyTarget extends CaseQuery {
  /** 0-based index among the elements the query matches. Default 0. */
  index?: number;
}

/** The state of one element after a key. */
export interface KeyState extends KeyTarget {
  /** Attribute values; `null` means the attribute must be absent. */
  attributes?: Record<string, string | null>;
  /** Exact text content. */
  text?: string;
  /** The `value` of a form control. */
  value?: string;
}

/** What must be true after one key press. */
export interface KeyExpectation {
  /** The element that has focus afterwards; `"body"` when focus left the component. */
  focus?: KeyTarget | "body";
  /** The element an `aria-activedescendant` owner (listbox) points at afterwards. */
  activeDescendant?: { owner: KeyTarget; target: KeyTarget };
  /** Element states afterwards. */
  state?: KeyState[];
  /** How many times each spied callback (see `KeyboardScenario.handlers`) has been called so far. */
  calls?: Record<string, number>;
  /** The argument of the last call of a spied callback. */
  lastCall?: Record<string, unknown>;
}

/** One key press: where focus is, the key, and what it must do. */
export interface KeyStep {
  /**
   * The key, as a user presses it: "Tab", "Shift+Tab", "Enter", "Space", "Escape",
   * "ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", or one character ("a");
   * "Control+k" and "Meta+k" hold Ctrl or ⌘ (Meta) while pressing the key.
   */
  key: string;
  /**
   * Where focus is before the key: an element (focused first), or `"start"` (nothing focused,
   * so "Tab" reaches the first tab stop). Omitted: wherever the previous step left focus.
   */
  from?: KeyTarget | "start";
  expect: KeyExpectation;
}

/** A render of the component (same shape as a RenderCase) and the keys pressed on it. */
export interface KeyboardScenario {
  name: string;
  props: Record<string, unknown>;
  children?: string;
  /** Callback props the runner replaces with spies, for `expect.calls` / `expect.lastCall`. */
  handlers?: string[];
  steps: KeyStep[];
}

/** The keyboard contract of one interactive component. */
export interface ComponentKeyboard {
  /** Component export name; the same as its `ComponentCases.component`. */
  component: string;
  scenarios: KeyboardScenario[];
}
