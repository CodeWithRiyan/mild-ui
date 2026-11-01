"use client";

// packages/react/src/components/TagsInput/TagsInput.tsx
import * as React from "react";
import { addTokens, removeTokenAt, splitTokens, tagsKeyAction } from "@mild-ui/primitives/tags";
import type { TagsInputCoreProps, TagsInputEvent } from "../../types";
import { cn } from "../../utils";
import { formatTagsAnnouncement } from "../../utils/tags-input";
import { useControllableState } from "../../hooks/useControllableState";
import { Tag } from "../Tag";

const DEFAULT_SEPARATORS = [","];
const NO_TAGS: string[] = [];
// Pasted text from a spreadsheet or a list comes one item per line.
const PASTE_SEPARATORS = ["\n", "\t"];

export interface TagsInputProps
  extends
    TagsInputCoreProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      keyof TagsInputCoreProps | "onChange" | "type" | "children" | "size"
    > {
  /** Class names for the field wrapper. */
  className?: string;
}

/**
 * Free-text tags. Enter or a separator key turns the typed text into a tag, Backspace in the empty
 * field removes the last one, and pasted text is split into tags. Duplicates, a `max` and a
 * `validate` function refuse tags, and each change is announced.
 */
export const TagsInput = React.forwardRef<HTMLInputElement, TagsInputProps>((props, ref) => {
  const {
    value,
    defaultValue,
    onValueChange,
    separators = DEFAULT_SEPARATORS,
    max,
    allowDuplicates = false,
    validate,
    onTokenRejected,
    addOnBlur = false,
    formatAnnouncement = formatTagsAnnouncement,
    removeLabel = "Remove",
    size = "md",
    invalid = false,
    disabled = false,
    readOnly = false,
    name,
    className,
    onKeyDown,
    onBlur,
    onPaste,
    ...inputProps
  } = props;
  const [tags, setTags] = useControllableState<string[]>(
    value,
    defaultValue ?? NO_TAGS,
    onValueChange,
  );
  const [text, setText] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const input = React.useRef<HTMLInputElement | null>(null);
  const editable = !disabled && !readOnly;

  const announce = (event: TagsInputEvent): void => setAnnouncement(formatAnnouncement(event));

  const commit = (tokens: string[]): boolean => {
    const result = addTokens(tags, tokens, { max, allowDuplicates, validate });
    for (const token of result.values.slice(tags.length)) announce({ type: "added", token });
    const [first] = result.rejected;
    if (first) {
      announce({ type: "rejected", token: first.token, reason: first.reason });
      onTokenRejected?.(result.rejected);
    }
    if (result.values.length > tags.length) setTags(result.values);
    return result.rejected.length === 0;
  };

  const removeAt = (index: number): void => {
    const token = tags[index];
    if (token === undefined) return;
    setTags(removeTokenAt(tags, index));
    announce({ type: "removed", token });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !editable) return;
    const action = tagsKeyAction(
      {
        key: event.key,
        text,
        hasTokens: tags.length > 0,
        isComposing: event.nativeEvent.isComposing,
      },
      separators,
    );
    if (action === "commit") {
      event.preventDefault();
      if (commit([text])) setText("");
    } else if (action === "remove-last") {
      event.preventDefault();
      removeAt(tags.length - 1);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>): void => {
    onPaste?.(event);
    if (event.defaultPrevented || !editable) return;
    const pasted = event.clipboardData.getData("text");
    const tokens = splitTokens(pasted, [...separators, ...PASTE_SEPARATORS]);
    if (tokens.length < 2) return;
    event.preventDefault();
    commit(tokens);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>): void => {
    onBlur?.(event);
    if (addOnBlur && editable && text.trim() !== "" && commit([text])) setText("");
  };

  const setInput = (node: HTMLInputElement | null): void => {
    input.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <>
      <div
        role="presentation"
        className={cn(
          "mild-tags-input",
          `mild-tags-input--${size}`,
          invalid && "mild-tags-input--invalid",
          disabled && "mild-tags-input--disabled",
          className,
        )}
        onMouseDown={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          input.current?.focus();
        }}
      >
        {tags.map((tag, index) => (
          <Tag
            key={`${tag}-${index}`}
            size="sm"
            disabled={disabled}
            closeLabel={removeLabel}
            onClose={editable ? () => removeAt(index) : undefined}
          >
            {tag}
          </Tag>
        ))}
        <input
          {...inputProps}
          ref={setInput}
          type="text"
          className="mild-tags-input__input"
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          required={inputProps.required && tags.length === 0}
          placeholder={tags.length === 0 ? inputProps.placeholder : undefined}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={handleBlur}
        />
        {name &&
          tags.map((tag, index) => (
            <input key={`${tag}-${index}`} type="hidden" name={name} value={tag} />
          ))}
      </div>
      <span role="status" aria-live="polite" className="mild-tags-input__announcer">
        {announcement}
      </span>
    </>
  );
});
TagsInput.displayName = "TagsInput";
