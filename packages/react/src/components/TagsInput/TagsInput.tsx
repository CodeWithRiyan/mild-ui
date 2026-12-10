"use client";

// packages/react/src/components/TagsInput/TagsInput.tsx
//
// A text field that turns what is typed into removable tags. Behaviour (Enter or a comma adds,
// Backspace in the empty input removes the last, a paste splits on commas, the rules: no
// duplicates, a maximum, a validator) comes from `@mild-ui/primitives/tags-input`; this file
// renders the tags and the status that says why a tag was not added.
import * as React from "react";
import { createTagsInput, mergeTags } from "@mild-ui/primitives/tags-input";
import type { TagsInputCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { Tag } from "../Tag";

export interface TagsInputProps
  extends
    TagsInputCoreProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "value" | "size" | "max"> {
  /** Class names for the inner parts. */
  ui?: { root?: string; field?: string; tags?: string; tag?: string; message?: string };
}

/**
 * Tags typed into a field: Enter or a comma (`delimiter`) adds what was typed, Backspace in the
 * empty input removes the last tag, pasting "a, b, c" adds three. A tag already there (any case,
 * unless `allowDuplicates`), past `max`, or refused by `validate` is not added, and a polite
 * status says why. Each tag has a "Remove" button. Other props go to the input.
 */
export const TagsInput = React.forwardRef<HTMLInputElement, TagsInputProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      delimiter = ",",
      allowDuplicates = false,
      max,
      validate,
      onReject,
      addOnBlur = false,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      name,
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [message, setMessage] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    function add(incoming: string[]): void {
      const { tags, rejected } = mergeTags(current, incoming, { allowDuplicates, max, validate });
      setMessage(rejected.map((rejection) => rejection.message).join(" "));
      if (rejected.length > 0) onReject?.(rejected);
      if (tags.length !== current.length) setCurrent(tags);
    }

    function remove(index: number): void {
      setMessage("");
      setCurrent(current.filter((_, position) => position !== index));
    }

    const machine = useMachine(
      (input: HTMLInputElement, options) => createTagsInput({ input, ...options }),
      {
        delimiter,
        addOnBlur,
        disabled: disabled || readOnly,
        onAdd: add,
        onRemoveLast: () => {
          if (current.length > 0) remove(current.length - 1);
        },
      },
      undefined,
      [delimiter, addOnBlur],
    );

    useIsomorphicLayoutEffect(() => {
      machine.instance.current?.setDisabled(disabled || readOnly);
    });

    const composedRef = React.useCallback(
      (element: HTMLInputElement | null) => {
        inputRef.current = element;
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    const label = rest["aria-label"] as string | undefined;
    return (
      <div
        className={cn("mild-tags-input", `mild-tags-input--${size}`, ui?.root)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <div className={cn("mild-tags-input__field", ui?.field)}>
          {current.length > 0 && (
            <ul aria-label={label ?? "Tags"} className={cn("mild-tags-input__tags", ui?.tags)}>
              {current.map((tag, index) => (
                <li key={`${tag}-${index}`}>
                  <Tag
                    size="sm"
                    disabled={disabled || readOnly}
                    className={ui?.tag}
                    onClose={() => {
                      remove(index);
                      inputRef.current?.focus();
                    }}
                  >
                    {tag}
                  </Tag>
                </li>
              ))}
            </ul>
          )}
          <input
            ref={composedRef}
            type="text"
            autoComplete="off"
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={invalid || undefined}
            className={cn("mild-tags-input__input", className)}
            {...rest}
          />
        </div>
        <p role="status" aria-live="polite" className={cn("mild-tags-input__message", ui?.message)}>
          {message}
        </p>
        {name !== undefined &&
          current.map((tag, index) => (
            <input key={`${tag}-${index}`} type="hidden" name={name} value={tag} />
          ))}
      </div>
    );
  },
);
TagsInput.displayName = "TagsInput";
