"use client";

// packages/react/src/components/Combobox/Combobox.tsx
//
// A text field with a popup list of suggestions, filtered as you type. Behaviour (the ARIA
// combobox pattern: focus stays in the input, the active option is its aria-activedescendant,
// the arrow / Enter / Escape keys, clicks on options) comes from `@mild-ui/primitives/combobox`,
// built on `@mild-ui/primitives/listbox`; this file filters and renders the options and keeps
// the input's text.
import * as React from "react";
import { createCombobox } from "@mild-ui/primitives/combobox";
import type { ComboboxCoreProps, ComboboxOption } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { ChevronDownIcon } from "../icons";
import { ComboboxList, defaultFilter } from "./ComboboxList";

export interface ComboboxProps
  extends
    ComboboxCoreProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "value" | "size"> {
  /** Class names for the inner parts. */
  ui?: {
    root?: string;
    trigger?: string;
    content?: string;
    listbox?: string;
    group?: string;
    option?: string;
    empty?: string;
  };
}

/** The option whose label is `text` (any case), if it can be picked. */
export function findByLabel(options: readonly ComboboxOption[], text: string) {
  const wanted = text.trim().toLowerCase();
  return options.find((option) => !option.disabled && option.label.toLowerCase() === wanted);
}

/**
 * A text input (`role="combobox"`) with a popup listbox of `options`, filtered as you type (every
 * word, any case or accent; `filter` to change it). Focus stays in the input: Down Arrow opens
 * the list and moves through it, Up Arrow moves back, Enter picks the active option, Escape
 * closes the list and then clears the text. Without `allowCustomValue` the value is always an
 * option's (leaving the field with other text puts the selected label back; an empty field
 * clears the value); with it, what was typed is kept. Other props go to the input.
 */
export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      defaultValue = null,
      onValueChange,
      open,
      defaultOpen = false,
      onOpenChange,
      onInputValueChange,
      allowCustomValue = false,
      filter = defaultFilter,
      emptyMessage = "No results",
      listLabel,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      name,
      className,
      ui,
      onChange,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState<string | null>(
      value,
      defaultValue,
      onValueChange,
    );
    const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
    const labelOf = (selected: string | null) =>
      selected === null
        ? ""
        : (options.find((option) => option.value === selected)?.label ??
          (allowCustomValue ? selected : ""));
    const [text, setText] = React.useState(() => labelOf(current));
    // What filters the list: the typed text; "" (everything) once a value is picked.
    const [query, setQuery] = React.useState("");
    // A value from the parent shows its label.
    const [seen, setSeen] = React.useState(current);
    if (seen !== current) {
      setSeen(current);
      setText(labelOf(current));
      setQuery("");
    }

    const baseId = React.useId();
    const listboxId = `${baseId}-listbox`;
    const visible = options.filter((option) => filter(option, query));

    function type(next: string): void {
      setText(next);
      setQuery(next);
      onInputValueChange?.(next);
    }

    const machine = useMachine(
      (root: HTMLDivElement, machineOptions) =>
        createCombobox({
          input: root.querySelector<HTMLInputElement>(".mild-combobox__input")!,
          listbox: root.querySelector<HTMLElement>('[role="listbox"]')!,
          trigger: root.querySelector<HTMLElement>(".mild-combobox__trigger"),
          ...machineOptions,
        }),
      {
        value: current,
        allowCustomValue,
        disabled: disabled || readOnly,
        onInputChange: type,
        onSelect: (picked: string) => {
          setText(labelOf(picked));
          setQuery("");
          if (picked !== current) setCurrent(picked);
        },
        onCommit: (typed: string) => {
          const match = findByLabel(options, typed);
          setText(match ? match.label : typed);
          setQuery("");
          const next = match ? match.value : typed;
          if (next !== current) setCurrent(next);
        },
        onOpenChange: setOpen,
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setDisabled(disabled || readOnly);
      instance.setValue(current);
      instance.setOpen(isOpen);
      instance.refresh();
    });

    function leave(): void {
      setQuery("");
      const typed = text.trim();
      if (typed === "") {
        if (current !== null) setCurrent(null);
        return;
      }
      const match = findByLabel(options, typed);
      if (match) {
        setText(match.label);
        if (match.value !== current) setCurrent(match.value);
      } else if (allowCustomValue) {
        if (typed !== current) setCurrent(typed);
      } else {
        setText(labelOf(current));
      }
    }

    const label = listLabel ?? (rest["aria-label"] as string | undefined) ?? "Suggestions";
    return (
      <div
        ref={machine.ref}
        className={cn("mild-combobox", `mild-combobox--${size}`, ui?.root)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <input
          ref={ref}
          type="text"
          // The primitive keeps these up to date; rendered too for the server markup.
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          autoComplete="off"
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid || undefined}
          className={cn("mild-combobox__input", className)}
          onChange={(event) => {
            type(event.target.value);
            onChange?.(event);
          }}
          onBlur={(event) => {
            leave();
            onBlur?.(event);
          }}
          {...rest}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show suggestions"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          disabled={disabled || readOnly}
          className={cn("mild-combobox__trigger", ui?.trigger)}
        >
          <ChevronDownIcon />
        </button>
        <div className={cn("mild-combobox__content", ui?.content)} hidden={!isOpen}>
          <ComboboxList
            block="mild-combobox"
            id={listboxId}
            label={label}
            options={visible}
            allOptions={options}
            isSelected={(option) => option === current}
            ui={ui}
          />
          <div className={cn("mild-combobox__empty", ui?.empty)} role="status">
            {isOpen && visible.length === 0 ? emptyMessage : ""}
          </div>
        </div>
        {name !== undefined && <input type="hidden" name={name} value={current ?? ""} />}
      </div>
    );
  },
);
Combobox.displayName = "Combobox";
