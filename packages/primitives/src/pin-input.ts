/**
 * Headless PIN / one-time-code input: one box (an `<input>`) per character.
 *
 *   - Typing a character fills the box and moves focus to the next one; the last box stays.
 *   - Backspace on an empty box moves to the previous box and clears it; on a filled box it
 *     clears that box. ArrowLeft / ArrowRight (and Home / End) move between boxes.
 *   - Pasting (or a one-time code autofilled into one box) spreads the characters over the
 *     boxes from the focused one (from the first, when the paste is a whole code), skipping
 *     characters that are not allowed, and focuses the next empty box.
 *   - Every box gets `autocomplete="one-time-code"` (so the platform can offer a code from a
 *     text message), `inputmode="numeric"` for digits (`"text"` otherwise) and, if it has no
 *     name, `aria-label` "Digit 2 of 6" ("Character 2 of 6").
 *   - `onComplete` is called with the code when the last box is filled.
 *
 * The boxes are the `<input>` descendants of `element` (hidden ones aside), in order. The primitive owns their
 * values: render them uncontrolled and read the code from `onChange`; `setValue` syncs it.
 */

export type PinInputType = "numeric" | "alphanumeric";

export interface PinInputOptions {
  /** The element around the boxes. */
  element: HTMLElement;
  /** Initial code. */
  value?: string;
  /** `"numeric"` (digits, default) or `"alphanumeric"` (letters and digits). */
  type?: PinInputType;
  /** Called with the whole code (empty boxes left out) whenever it changes. */
  onChange?: (value: string) => void;
  /** Called with the code when every box is filled. */
  onComplete?: (value: string) => void;
  disabled?: boolean;
}

export interface PinInputInstance {
  readonly element: HTMLElement;
  getValue: () => string;
  /** Sets the code (cut to the number of boxes) without calling back. */
  setValue: (value: string) => void;
  setDisabled: (disabled: boolean) => void;
  /** Focuses the first empty box (or the last one). */
  focus: () => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

const PATTERNS: Record<PinInputType, RegExp> = {
  numeric: /^[0-9]$/,
  alphanumeric: /^[a-zA-Z0-9]$/,
};

export function createPinInput(options: PinInputOptions): PinInputInstance {
  const { element, onChange, onComplete } = options;
  const type = options.type ?? "numeric";
  const allowed = PATTERNS[type];
  // A hidden input that submits the code is not a box.
  const inputs = () =>
    Array.from(element.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'));
  let chars: string[] = [];
  let disabled = options.disabled ?? false;

  const valueOf = () => chars.join("");

  /** Writes `chars` into the boxes. */
  function render(): void {
    inputs().forEach((input, index) => {
      const char = chars[index] ?? "";
      if (input.value !== char) input.value = char;
      input.disabled = disabled;
      // For styling: a filled box (`:placeholder-shown` needs a placeholder).
      input.toggleAttribute("data-filled", char !== "");
    });
  }

  function setChars(next: string[]): void {
    const count = inputs().length;
    chars = Array.from({ length: count }, (_, index) => next[index] ?? "");
  }

  function report(): void {
    const value = valueOf();
    onChange?.(value);
    if (chars.length > 0 && chars.every((char) => char !== "")) onComplete?.(value);
  }

  function focusBox(index: number): void {
    const list = inputs();
    const input = list[Math.max(0, Math.min(list.length - 1, index))];
    input?.focus();
    input?.select();
  }

  /** Fills boxes from `start` with the allowed characters of `text`; focuses what comes next. */
  function spread(start: number, text: string): void {
    const incoming = Array.from(text).filter((char) => allowed.test(char));
    if (incoming.length === 0) return render();
    // A whole code pasted anywhere fills the boxes from the first.
    const from = incoming.length >= chars.length ? 0 : start;
    const next = chars.slice();
    incoming.slice(0, chars.length - from).forEach((char, offset) => {
      next[from + offset] = char;
    });
    chars = next;
    render();
    const empty = chars.findIndex((char) => char === "");
    focusBox(empty === -1 ? chars.length - 1 : Math.max(empty, from + incoming.length));
    report();
  }

  function handleInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const index = inputs().indexOf(input);
    if (index === -1) return;
    const typed = input.value;
    if (typed === "") {
      chars[index] = "";
      report();
      return;
    }
    if (Array.from(typed).length > 1) {
      // A box that already had a character gets the new one (typed before or after it);
      // anything longer is an autofilled or dropped code.
      const previous = chars[index];
      const without = previous && typed.length === 2 ? typed.replace(previous, "") : typed;
      if (Array.from(without).length === 1 && allowed.test(without)) {
        chars[index] = without;
        render();
        report();
        focusBox(index + 1);
        return;
      }
      spread(index, typed);
      return;
    }
    if (!allowed.test(typed)) {
      render();
      return;
    }
    chars[index] = typed;
    render();
    report();
    if (index < chars.length - 1) focusBox(index + 1);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;
    const index = inputs().indexOf(input);
    if (index === -1) return;
    switch (event.key) {
      case "Backspace":
        if (chars[index] === "" && index > 0) {
          event.preventDefault();
          chars[index - 1] = "";
          render();
          report();
          focusBox(index - 1);
        }
        return;
      case "Delete":
        event.preventDefault();
        if (chars[index] !== "") {
          chars[index] = "";
          render();
          report();
        }
        return;
      case "ArrowLeft":
        event.preventDefault();
        focusBox(index - 1);
        return;
      case "ArrowRight":
        event.preventDefault();
        focusBox(index + 1);
        return;
      case "Home":
        event.preventDefault();
        focusBox(0);
        return;
      case "End":
        event.preventDefault();
        focusBox(chars.length - 1);
        return;
      default:
    }
  }

  function handlePaste(event: ClipboardEvent): void {
    const index = inputs().indexOf(event.target as HTMLInputElement);
    if (index === -1) return;
    event.preventDefault();
    spread(index, event.clipboardData?.getData("text") ?? "");
  }

  function handleFocus(event: FocusEvent): void {
    const input = event.target as HTMLInputElement;
    if (inputs().includes(input)) input.select();
  }

  inputs().forEach((input, index, list) => {
    input.setAttribute("autocomplete", "one-time-code");
    input.setAttribute("inputmode", type === "numeric" ? "numeric" : "text");
    if (!input.hasAttribute("aria-label") && !input.hasAttribute("aria-labelledby")) {
      const noun = type === "numeric" ? "Digit" : "Character";
      input.setAttribute("aria-label", `${noun} ${index + 1} of ${list.length}`);
    }
  });
  setChars(Array.from(options.value ?? ""));
  render();

  element.addEventListener("input", handleInput);
  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("paste", handlePaste);
  element.addEventListener("focusin", handleFocus);

  return {
    element,
    getValue: valueOf,
    setValue: (value) => {
      const next = Array.from(value).filter((char) => allowed.test(char));
      // The same code (its boxes may have gaps: "4_2" is "42") stays where it is.
      if (next.join("") === valueOf() && chars.length === inputs().length) return;
      setChars(next);
      render();
    },
    setDisabled: (next) => {
      disabled = next;
      render();
    },
    focus: () => {
      const empty = chars.findIndex((char) => char === "");
      focusBox(empty === -1 ? chars.length - 1 : empty);
    },
    destroy: () => {
      element.removeEventListener("input", handleInput);
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("paste", handlePaste);
      element.removeEventListener("focusin", handleFocus);
    },
  };
}
