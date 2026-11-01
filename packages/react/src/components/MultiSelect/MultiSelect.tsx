"use client";

// packages/react/src/components/MultiSelect/MultiSelect.tsx
//
// A field of removable chips plus a text input that opens a floating, multi-selectable list.
// State and the keyboard model live in `useMultiSelect` (and `@mild-ui/primitives/combobox`); the
// list is the one `Combobox` uses.
import * as React from "react";
import type { MultiSelectCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMultiSelect } from "../../hooks/useMultiSelect";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { ComboboxPanel } from "../Combobox/ComboboxPanel";
import { ChevronDownIcon } from "../icons";
import { Portal } from "../Portal";
import { Tag } from "../Tag";

export interface MultiSelectProps
  extends
    MultiSelectCoreProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      keyof MultiSelectCoreProps | "onChange" | "type" | "role" | "children" | "value"
    > {
  /** Class names for the field wrapper. */
  className?: string;
}

/**
 * Select several options ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with a
 * multi-selectable listbox). Typing filters the options, Arrow keys move through them, Enter toggles
 * the active one and the list stays open. Backspace in the empty field removes the last chip.
 * For async options pass the fetched list, `filter={null}`, `loading` and `error`.
 */
export const MultiSelect = React.forwardRef<HTMLInputElement, MultiSelectProps>((props, ref) => {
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
    max,
    closeOnSelect,
    formatResultCount = defaultFormatResultCount,
    disabled = false,
    size = "md",
    invalid = false,
    name,
    id,
    placeholder,
    emptyMessage = "No results",
    loadingMessage = "Loading…",
    errorMessage = "Could not load the options",
    listLabel,
    toggleLabel = "Toggle options",
    removeLabel = "Remove",
    container,
    className,
    onKeyDown,
    ...inputProps
  } = props;
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const wrapper = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement | null>(null);
  const select = useMultiSelect({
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
    max,
    closeOnSelect,
    disabled,
  });
  const { inputRef } = select;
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
  if (select.status === "error") message = errorMessage;
  else if (select.status === "loading") message = loadingMessage;
  else if (select.status === "empty") message = emptyMessage;
  const announcement = message ?? formatResultCount(select.options.length);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.key === "Backspace" && select.inputValue === "" && select.values.length > 0) {
      select.removeLast();
    }
  };

  return (
    <>
      <div
        ref={wrapper}
        role="presentation"
        className={cn(
          "mild-multi-select",
          `mild-multi-select--${size}`,
          invalid && "mild-multi-select--invalid",
          disabled && "mild-multi-select--disabled",
          className,
        )}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) event.preventDefault();
          if (event.target === event.currentTarget) input.current?.focus();
        }}
      >
        <div className="mild-multi-select__chips">
          {select.selected.map((option) => (
            <Tag
              key={option.value}
              size="sm"
              disabled={disabled}
              closeLabel={removeLabel}
              onClose={disabled ? undefined : () => select.remove(option.value)}
            >
              {option.label}
            </Tag>
          ))}
          <input
            {...inputProps}
            ref={setInput}
            id={inputId}
            type="text"
            className="mild-multi-select__input"
            value={select.inputValue}
            placeholder={select.values.length === 0 ? placeholder : undefined}
            disabled={disabled}
            required={inputProps.required && select.values.length === 0}
            aria-invalid={invalid || undefined}
            onChange={(event) => select.handleInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          className="mild-multi-select__toggle"
          aria-label={toggleLabel}
          aria-expanded={select.open}
          aria-controls={select.open ? select.listId : undefined}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            select.setOpen(!select.open);
            input.current?.focus();
          }}
        >
          <ChevronDownIcon />
        </button>
        {name &&
          select.values.map((selectedValue) => (
            <input key={selectedValue} type="hidden" name={name} value={selectedValue} />
          ))}
      </div>
      <span role="status" aria-live="polite" className="mild-combobox__announcer">
        {select.open ? announcement : ""}
      </span>
      {select.open && (
        <Portal container={container}>
          <ComboboxPanel
            listId={select.listId}
            labelledBy={inputId}
            listLabel={listLabel}
            options={select.options}
            selectedValue={null}
            selectedValues={select.values}
            busy={loading}
            message={message}
            isError={select.status === "error"}
            getReference={() => wrapper.current}
            listRef={select.listRef}
            onRendered={select.refreshList}
            onDismiss={() => select.setOpen(false)}
          />
        </Portal>
      )}
    </>
  );
});
MultiSelect.displayName = "MultiSelect";
