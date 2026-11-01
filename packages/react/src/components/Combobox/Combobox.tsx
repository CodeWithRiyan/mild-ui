"use client";

// packages/react/src/components/Combobox/Combobox.tsx
//
// A text input with a floating list of suggestions. State and the keyboard model live in
// `useCombobox` (and `@mild-ui/primitives/combobox`); this file renders the field, the toggle
// button and the list through a portal.
import * as React from "react";
import type { ComboboxCoreProps } from "../../types";
import { cn } from "../../utils";
import { useCombobox } from "../../hooks/useCombobox";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { ChevronDownIcon } from "../icons";
import { Portal } from "../Portal";
import { ComboboxPanel } from "./ComboboxPanel";

export interface ComboboxProps
  extends
    ComboboxCoreProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      keyof ComboboxCoreProps | "onChange" | "type" | "role" | "children"
    > {}

/**
 * Autocomplete field ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), list
 * autocomplete). Typing filters `options`; Arrow keys move through them, Enter picks one, Escape
 * closes the list. Enter with nothing highlighted is left alone, so the surrounding form submits.
 * For async options pass the fetched list, `filter={null}`, `loading` and `error`. The count of
 * matches is announced through a live region.
 */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>((props, ref) => {
  const {
    options,
    value,
    defaultValue,
    onValueChange,
    inputValue,
    defaultInputValue,
    onInputChange,
    open,
    defaultOpen,
    onOpenChange,
    filter,
    loading = false,
    error = false,
    allowCustomValue = false,
    formatResultCount = defaultFormatResultCount,
    disabled = false,
    size = "md",
    invalid = false,
    name,
    id,
    emptyMessage = "No results",
    loadingMessage = "Loading…",
    errorMessage = "Could not load the options",
    listLabel,
    toggleLabel = "Toggle options",
    container,
    className,
    ...inputProps
  } = props;
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const wrapper = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement | null>(null);
  const combobox = useCombobox({
    options,
    value,
    defaultValue,
    onValueChange,
    inputValue,
    defaultInputValue,
    onInputChange,
    open,
    defaultOpen,
    onOpenChange,
    filter,
    loading,
    error,
    allowCustomValue,
    disabled,
  });
  const { inputRef } = combobox;
  const setInput = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      inputRef(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [inputRef, ref],
  );

  let message: string | null = null;
  if (combobox.status === "error") message = errorMessage;
  else if (combobox.status === "loading") message = loadingMessage;
  else if (combobox.status === "empty") message = emptyMessage;
  const announcement = message ?? formatResultCount(combobox.options.length);
  const submitted = combobox.value ?? (allowCustomValue ? combobox.inputValue : "");

  return (
    <>
      <div
        ref={wrapper}
        className={cn(
          "mild-combobox",
          `mild-combobox--${size}`,
          invalid && "mild-combobox--invalid",
          disabled && "mild-combobox--disabled",
          className,
        )}
      >
        <input
          {...inputProps}
          ref={setInput}
          id={inputId}
          type="text"
          className="mild-combobox__input"
          value={combobox.inputValue}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(event) => combobox.handleInputChange(event.target.value)}
          onBlur={(event) => {
            inputProps.onBlur?.(event);
            combobox.handleBlur();
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          className="mild-combobox__toggle"
          aria-label={toggleLabel}
          aria-expanded={combobox.open}
          aria-controls={combobox.open ? combobox.listId : undefined}
          // Keep focus in the input while the button is pressed.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            combobox.setOpen(!combobox.open);
            input.current?.focus();
          }}
        >
          <ChevronDownIcon />
        </button>
        {name && <input type="hidden" name={name} value={submitted} />}
      </div>
      <span role="status" aria-live="polite" className="mild-combobox__announcer">
        {combobox.open ? announcement : ""}
      </span>
      {combobox.open && (
        <Portal container={container}>
          <ComboboxPanel
            listId={combobox.listId}
            labelledBy={inputId}
            listLabel={listLabel}
            options={combobox.options}
            selectedValue={combobox.value}
            busy={loading}
            message={message}
            isError={combobox.status === "error"}
            getReference={() => wrapper.current}
            listRef={combobox.listRef}
            onRendered={combobox.refreshList}
            onDismiss={() => combobox.setOpen(false)}
          />
        </Portal>
      )}
    </>
  );
});
Combobox.displayName = "Combobox";
