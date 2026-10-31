/**
 * Headless PIN / one-time-code input: one single-character cell per digit.
 *
 * There is no APG pattern for a segmented code field; this follows the conventions of the group
 * pattern and the HTML autofill spec (`autocomplete="one-time-code"`, so the OS can suggest the
 * code it just received by SMS).
 *
 * - A character key fills the focused cell and moves on to the next.
 * - Backspace clears the cell; on an empty cell it steps back and clears the previous one.
 * - Arrow keys, Home and End move between cells.
 * - Pasting (or an autofill that writes the whole code into one cell) is spread over the cells.
 *
 * No framework, no dependencies: it drives inputs you already rendered.
 */

export type PinInputType = "numeric" | "alphanumeric";

export interface PinInputConfig {
  /** Characters accepted: digits only (default) or letters and digits. */
  type: PinInputType;
  /** Hide the characters, as a password field does. */
  mask: boolean;
}

export interface PinInputOptions extends Partial<PinInputConfig> {
  /** Container of the cells. Gets `role="group"`. */
  element: HTMLElement;
  /** One text input per cell, in order. */
  inputs: HTMLInputElement[];
  /** Initial code. Extra characters beyond the number of cells are dropped. */
  value: string;
  /** Called when the user changes the code (not when `setValue` is called). */
  onChange?: (value: string) => void;
  /** Called when the user changes the code and every cell is filled. */
  onComplete?: (value: string) => void;
}

export interface PinInputInstance {
  readonly element: HTMLElement;
  /** The characters typed so far, without gaps. */
  getValue: () => string;
  /** Fills the cells without calling `onChange`. */
  setValue: (value: string) => void;
  setOptions: (options: Partial<PinInputConfig>) => void;
  /** Focuses the cell at `index` (the first by default). */
  focus: (index?: number) => void;
  /** Empties every cell without calling `onChange`. */
  clear: () => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

const ACCEPTED: Record<PinInputType, RegExp> = {
  numeric: /^[0-9]$/,
  alphanumeric: /^[\p{L}\p{N}]$/u,
};

export function createPinInput(options: PinInputOptions): PinInputInstance {
  const { element, inputs, onChange, onComplete } = options;
  const config: PinInputConfig = { type: options.type ?? "numeric", mask: options.mask ?? false };
  const size = inputs.length;
  let cells: string[] = [];

  const accepts = (character: string): boolean => ACCEPTED[config.type].test(character);
  const filter = (text: string): string[] => Array.from(text).filter(accepts);
  const joined = (): string => cells.join("");

  function setCells(characters: string[]): void {
    cells = Array.from({ length: size }, (_, index) => characters[index] ?? "");
  }

  function render(): void {
    element.setAttribute("role", "group");
    inputs.forEach((input, index) => {
      input.setAttribute("autocomplete", "one-time-code");
      input.setAttribute("inputmode", config.type === "numeric" ? "numeric" : "text");
      input.setAttribute("type", config.mask ? "password" : "text");
      if (config.type === "numeric") input.setAttribute("pattern", "[0-9]*");
      else input.removeAttribute("pattern");
      input.value = cells[index]!;
    });
  }

  function report(): void {
    // Read before calling out: a controlled parent may answer by resetting the cells.
    const code = joined();
    const complete = cells.every((cell) => cell !== "");
    onChange?.(code);
    if (complete) onComplete?.(code);
  }

  function focusCell(index: number): void {
    inputs[Math.min(Math.max(index, 0), size - 1)]?.focus();
  }

  /** Writes `characters` from cell `start` on; returns the index of the last cell written. */
  function fillFrom(start: number, characters: string[]): number {
    const first = characters.length >= size ? 0 : start;
    const written = characters.slice(0, size - first);
    written.forEach((character, offset) => {
      cells[first + offset] = character;
    });
    render();
    return first + written.length - 1;
  }

  function cellIndex(event: Event): number {
    return inputs.indexOf(event.target as HTMLInputElement);
  }

  function handleBackspace(index: number): void {
    if (cells[index] !== "") {
      cells[index] = "";
    } else if (index > 0) {
      cells[index - 1] = "";
      focusCell(index - 1);
    } else {
      return;
    }
    render();
    report();
  }

  function handleNavigation(key: string, index: number): boolean {
    if (key === "ArrowLeft") focusCell(index - 1);
    else if (key === "ArrowRight") focusCell(index + 1);
    else if (key === "Home") focusCell(0);
    else if (key === "End") focusCell(size - 1);
    else return false;
    return true;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const index = cellIndex(event);
    if (index < 0 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Backspace") {
      event.preventDefault();
      handleBackspace(index);
    } else if (event.key === "Delete") {
      event.preventDefault();
      cells[index] = "";
      render();
      report();
    } else if (handleNavigation(event.key, index)) {
      event.preventDefault();
    } else if (event.key.length === 1) {
      // One printable character: handled here so a filled cell is replaced, never doubled.
      event.preventDefault();
      if (!accepts(event.key)) return;
      cells[index] = event.key;
      render();
      focusCell(index + 1);
      report();
    }
  }

  function handleInput(event: Event): void {
    const index = cellIndex(event);
    if (index < 0) return;
    // Autofill and virtual keyboards write straight into a cell instead of sending keys.
    const characters = filter((event.target as HTMLInputElement).value);
    if (characters.length === 0) {
      cells[index] = "";
      render();
    } else {
      focusCell(fillFrom(index, characters) + 1);
    }
    report();
  }

  function handlePaste(event: Event): void {
    const index = cellIndex(event);
    if (index < 0) return;
    event.preventDefault();
    const text = (event as ClipboardEvent).clipboardData?.getData("text") ?? "";
    const characters = filter(text);
    if (characters.length === 0) return;
    focusCell(fillFrom(index, characters) + 1);
    report();
  }

  function handleFocus(event: Event): void {
    if (cellIndex(event) >= 0) (event.target as HTMLInputElement).select();
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("input", handleInput);
  element.addEventListener("paste", handlePaste);
  element.addEventListener("focusin", handleFocus);
  setCells(filter(options.value));
  render();

  return {
    element,
    getValue: joined,
    setValue: (next) => {
      // The same code can sit in different cells (gaps); re-filling would shift them.
      if (next === joined()) return;
      setCells(filter(next));
      render();
    },
    setOptions: (next) => {
      if (next.type !== undefined) config.type = next.type;
      if (next.mask !== undefined) config.mask = next.mask;
      render();
    },
    focus: (index = 0) => focusCell(index),
    clear: () => {
      setCells([]);
      render();
    },
    destroy: () => {
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("input", handleInput);
      element.removeEventListener("paste", handlePaste);
      element.removeEventListener("focusin", handleFocus);
    },
  };
}
