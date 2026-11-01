import * as React from "react";
import type { ComboboxOption } from "../../types";
import { cn } from "../../utils";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useMachine } from "../../hooks/useMachine";
import { CheckIcon } from "../icons";

export interface ComboboxPanelProps {
  listId: string;
  /** Id of the element that names the listbox (the input). */
  labelledBy: string;
  listLabel?: string;
  options: readonly ComboboxOption[];
  selectedValue: string | null;
  /** Selected values of a multi-select list; takes the place of `selectedValue`. */
  selectedValues?: readonly string[];
  busy: boolean;
  /** Message shown below the options (empty, loading, error), or `null`. */
  message: string | null;
  isError: boolean;
  getReference: () => HTMLElement | null;
  listRef: React.RefCallback<HTMLElement>;
  onRendered: () => void;
  onDismiss: () => void;
}

/**
 * The floating list of a `Combobox`: placed under the field (as wide as it), on the overlay stack
 * so Escape and presses outside close it, and re-reading its options after every render.
 */
export function ComboboxPanel({
  listId,
  labelledBy,
  listLabel,
  options,
  selectedValue,
  selectedValues,
  busy,
  message,
  isError,
  getReference,
  listRef,
  onRendered,
  onDismiss,
}: ComboboxPanelProps): React.ReactElement {
  const machine = useMachine(
    (element: HTMLDivElement, handlers) =>
      createFloatingLayer(element, {
        placement: "bottom-start",
        offset: 4,
        closeOnEscape: true,
        closeOnOutsidePress: true,
        closeOnFocusOutside: false,
        matchWidth: true,
        ...handlers,
      }),
    { getReference, onDismiss },
  );
  const isSelected = (value: string): boolean =>
    selectedValues ? selectedValues.includes(value) : value === selectedValue;
  // Every render: the options may have changed, and the first render is when the list appears.
  useIsomorphicLayoutEffect(onRendered);

  return (
    <div ref={machine.ref} className="mild-combobox__list" data-state="open">
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={listLabel}
        aria-labelledby={listLabel ? undefined : labelledBy}
        aria-multiselectable={selectedValues ? true : undefined}
        aria-busy={busy || undefined}
      >
        {options.map((option) => (
          <div
            key={option.value}
            role="option"
            data-value={option.value}
            aria-selected={isSelected(option.value)}
            aria-disabled={option.disabled || undefined}
            className="mild-combobox__option"
          >
            {option.label}
            {isSelected(option.value) && <CheckIcon />}
          </div>
        ))}
      </div>
      {message && (
        <div className={cn("mild-combobox__status", isError && "mild-combobox__status--error")}>
          {message}
        </div>
      )}
    </div>
  );
}
