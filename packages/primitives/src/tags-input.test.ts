import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createTagsInput,
  mergeTags,
  splitTags,
  type TagsInputInstance,
  type TagsInputOptions,
} from "./tags-input";

const created: TagsInputInstance[] = [];

function mount(options: Partial<TagsInputOptions> = {}) {
  document.body.innerHTML = `<input aria-label="Tags" />`;
  const input = document.querySelector("input")!;
  const onAdd = vi.fn();
  const onRemoveLast = vi.fn();
  const instance = createTagsInput({ input, onAdd, onRemoveLast, ...options });
  created.push(instance);
  input.focus();
  return { input, onAdd, onRemoveLast, instance };
}

const press = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  document.activeElement!.dispatchEvent(event);
  return event;
};

function paste(input: HTMLInputElement, text: string) {
  const event = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  input.dispatchEvent(event);
  return event;
}

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("createTagsInput", () => {
  it("Enter or a comma adds the typed tag and empties the input", () => {
    const { input, onAdd } = mount();
    input.value = "  react ";
    expect(press("Enter").defaultPrevented).toBe(true);
    expect(onAdd).toHaveBeenLastCalledWith(["react"]);
    expect(input.value).toBe("");
    input.value = "vue";
    expect(press(",").defaultPrevented).toBe(true);
    expect(onAdd).toHaveBeenLastCalledWith(["vue"]);
    // Nothing typed: Enter is left alone (a form may submit), a comma is swallowed.
    expect(press("Enter").defaultPrevented).toBe(false);
    expect(press(",").defaultPrevented).toBe(true);
    expect(onAdd).toHaveBeenCalledTimes(2);
  });

  it("Backspace in the empty input removes the last tag", () => {
    const { input, onRemoveLast } = mount();
    input.value = "x";
    expect(press("Backspace").defaultPrevented).toBe(false);
    input.value = "";
    expect(press("Backspace").defaultPrevented).toBe(true);
    expect(onRemoveLast).toHaveBeenCalledTimes(1);
  });

  it("paste splits on commas and new lines; plain text pastes as usual", () => {
    const { input, onAdd } = mount();
    input.value = "al";
    input.setSelectionRange(2, 2);
    expect(paste(input, "pha, beta,\ngamma").defaultPrevented).toBe(true);
    expect(onAdd).toHaveBeenLastCalledWith(["alpha", "beta", "gamma"]);
    expect(input.value).toBe("");
    expect(paste(input, "delta").defaultPrevented).toBe(false);
    expect(paste(input, "a\nb").defaultPrevented).toBe(true);
    expect(onAdd).toHaveBeenLastCalledWith(["a", "b"]);
  });

  it("another delimiter, add on blur, disabled", () => {
    const { input, onAdd, onRemoveLast, instance } = mount({ delimiter: ";", addOnBlur: true });
    input.value = "one";
    press(";");
    expect(onAdd).toHaveBeenLastCalledWith(["one"]);
    input.value = "two";
    input.dispatchEvent(new FocusEvent("blur"));
    expect(onAdd).toHaveBeenLastCalledWith(["two"]);
    instance.setDisabled(true);
    input.value = "three";
    press("Enter");
    input.value = "";
    press("Backspace");
    paste(input, "a;b");
    input.dispatchEvent(new FocusEvent("blur"));
    expect(onAdd).toHaveBeenCalledTimes(2);
    expect(onRemoveLast).not.toHaveBeenCalled();
    const composing = new KeyboardEvent("keydown", { key: "Enter", isComposing: true });
    instance.setDisabled(false);
    input.value = "x";
    input.dispatchEvent(composing);
    expect(onAdd).toHaveBeenCalledTimes(2);
  });

  it("without a selection, a paste goes at the end; no clipboard data is plain", () => {
    const { input, onAdd } = mount();
    Object.defineProperty(input, "selectionStart", { value: null });
    Object.defineProperty(input, "selectionEnd", { value: null });
    input.value = "x";
    paste(input, ",y");
    expect(onAdd).toHaveBeenLastCalledWith(["x", "y"]);
    const event = new Event("paste", { bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe("splitTags and mergeTags", () => {
  it("splits and trims", () => {
    expect(splitTags(" a, b,,c\r\nd ")).toEqual(["a", "b", "c", "d"]);
    expect(splitTags("a;b", ";")).toEqual(["a", "b"]);
  });

  it("keeps out duplicates (any case), tags past max and invalid ones, saying why", () => {
    const result = mergeTags(["React"], ["react", "Vue", "Svelte", "x"], {
      max: 3,
      validate: (tag) => (tag.length < 2 ? "Tags need two letters." : null),
    });
    expect(result.tags).toEqual(["React", "Vue", "Svelte"]);
    expect(result.rejected).toEqual([
      { tag: "react", reason: "duplicate", message: '"react" is already added.' },
      { tag: "x", reason: "invalid", message: "Tags need two letters." },
    ]);
    expect(mergeTags(["a", "b"], ["c"], { max: 2 }).rejected[0].message).toBe(
      '"c" was not added: at most 2.',
    );
    expect(mergeTags(["a"], ["a"], { allowDuplicates: true }).tags).toEqual(["a", "a"]);
    expect(mergeTags([], ["a"]).tags).toEqual(["a"]);
  });
});
