"use client";

// packages/react/src/components/MultiSelect/MultiSelect.tsx
//
// A combobox of several values, shown as removable tags. Behaviour (the ARIA combobox keys,
// focus kept in the input, the active option as aria-activedescendant, picks that toggle and keep
// the list open, Backspace in the empty input) comes from `@mild-ui/primitives/combobox`; this
// file filters and renders the options and the tags.
import * as React from "react";
import { createCombobox } from "@mild-ui/primitives/combobox";
import type { MultiSelectCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { CheckIcon, ChevronDownIcon } from "../icons";
import { Tag } from "../Tag";
import { ComboboxList, defaultFilter } from "../Combobox/ComboboxList";

export interface MultiSelectProps
  extends
    MultiSelectCoreProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, "defaultValue" | "value" | "size" | "max"> {
  /** Class names for the inner parts. */
  ui?: {
    root?: string;
    tags?: string;
    tag?: string;
    trigger?: string;
    content?: string;
    listbox?: string;
    group?: string;
    option?: string;
    empty?: string;
  };
}

/**
 * Several values picked from `options`: a combobox whose listbox is `aria-multiselectable`, the
 * values shown before the input as tags with a "Remove" button. Typing filters; Enter or a click
 * toggles the active option and leaves the list open; Escape closes it; Backspace in the empty
 * input removes the last value. `max` caps how many can be picked. Other props go to the input.
 */
export const MultiSelect = React.forwardRef<HTMLInputElement, MultiSelectProps>(
  (
    {
      options,
      value,
      defaultValue = [],
      onValueChange,
      open,
      defaultOpen = false,
      onOpenChange,
      onInputValueChange,
      filter = defaultFilter,
      emptyMessage = "No results",
      listLabel,
      tagsLabel = "Selected",
      max,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      name,
      className,
      ui,
      onChange,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
    const [text, setText] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const baseId = React.useId();
    const listboxId = `${baseId}-listbox`;
    const visible = options.filter((option) => filter(option, text));
    const full = max !== undefined && current.length >= max;

    function type(next: string): void {
      setText(next);
      onInputValueChange?.(next);
    }

    function toggle(picked: string): void {
      // Past `max` the other options are disabled, so a pick is always allowed here.
      setCurrent(
        current.includes(picked)
          ? current.filter((entry) => entry !== picked)
          : [...current, picked],
      );
      type("");
    }

    function remove(removed: string): void {
      setCurrent(current.filter((entry) => entry !== removed));
      inputRef.current?.focus();
    }

    const machine = useMachine(
      (root: HTMLDivElement, machineOptions) =>
        createCombobox({
          input: root.querySelector<HTMLInputElement>(".mild-multi-select__input")!,
          listbox: root.querySelector<HTMLElement>('[role="listbox"]')!,
          trigger: root.querySelector<HTMLElement>(".mild-multi-select__trigger"),
          multiple: true,
          ...machineOptions,
        }),
      {
        disabled: disabled || readOnly,
        onInputChange: type,
        onSelect: toggle,
        onOpenChange: setOpen,
        onBackspaceEmpty: () => {
          if (current.length > 0) setCurrent(current.slice(0, -1));
        },
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setDisabled(disabled || readOnly);
      instance.setOpen(isOpen);
      instance.refresh();
    });

    const composedInputRef = React.useCallback(
      (element: HTMLInputElement | null) => {
        inputRef.current = element;
        assignRef(ref, element);
      },
      [ref],
    );

    const labelOf = (entry: string) =>
      options.find((option) => option.value === entry)?.label ?? entry;
    const label = listLabel ?? (rest["aria-label"] as string | undefined) ?? "Suggestions";
    return (
      <div
        ref={machine.ref}
        className={cn("mild-multi-select", `mild-multi-select--${size}`, ui?.root)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        {current.length > 0 && (
          <ul aria-label={tagsLabel} className={cn("mild-multi-select__tags", ui?.tags)}>
            {current.map((entry) => (
              <li key={entry}>
                <Tag
                  size="sm"
                  disabled={disabled || readOnly}
                  onClose={() => remove(entry)}
                  className={ui?.tag}
                >
                  {labelOf(entry)}
                </Tag>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={composedInputRef}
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
          className={cn("mild-multi-select__input", className)}
          onChange={(event) => {
            type(event.target.value);
            onChange?.(event);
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
          className={cn("mild-multi-select__trigger", ui?.trigger)}
        >
          <ChevronDownIcon />
        </button>
        <div className={cn("mild-multi-select__content", ui?.content)} hidden={!isOpen}>
          <ComboboxList
            block="mild-multi-select"
            id={listboxId}
            label={label}
            options={visible.map((option) =>
              full && !current.includes(option.value) ? { ...option, disabled: true } : option,
            )}
            allOptions={options}
            isSelected={(entry) => current.includes(entry)}
            renderOption={(option) => (
              <>
                <CheckIcon className="mild-multi-select__check" />
                {option.label}
              </>
            )}
            multiselectable
            ui={ui}
          />
          <div className={cn("mild-multi-select__empty", ui?.empty)} role="status">
            {isOpen && visible.length === 0 ? emptyMessage : ""}
          </div>
        </div>
        {name !== undefined &&
          current.map((entry) => <input key={entry} type="hidden" name={name} value={entry} />)}
      </div>
    );
  },
);
MultiSelect.displayName = "MultiSelect";
