import * as React from "react";
import { createCombobox, filterOptions } from "@mild-ui/primitives/combobox";
import { removeLastToken, removeTokenAt, toggleToken } from "@mild-ui/primitives/tags";
import type { MultiSelectOption, MultiSelectStateProps } from "../types";
import { useKnownOptions, type ComboboxStatus } from "./useCombobox";
import { useControllableState } from "./useControllableState";
import { useMachine } from "./useMachine";
import { useOpenState } from "./useOpenState";

const NO_VALUES: string[] = [];

export interface UseMultiSelectResult {
  open: boolean;
  setOpen: (open: boolean) => void;
  inputValue: string;
  handleInputChange: (text: string) => void;
  values: string[];
  /** The selected options in selection order (a value without a known option keeps its value as label). */
  selected: MultiSelectOption[];
  /** Options after filtering; those that cannot be picked any more are disabled. */
  options: MultiSelectOption[];
  status: ComboboxStatus;
  toggle: (value: string) => void;
  remove: (value: string) => void;
  /** Backspace in an empty field. */
  removeLast: () => void;
  listId: string;
  inputRef: React.RefCallback<HTMLInputElement>;
  listRef: React.RefCallback<HTMLElement>;
  refreshList: () => void;
}

/**
 * State and keyboard wiring of a multi-select, without markup. The keyboard model (Arrow, Enter,
 * Escape, `aria-activedescendant`) is the combobox primitive's; picking an option toggles it and
 * keeps the list open, so several can be chosen in a row.
 */
export function useMultiSelect(props: MultiSelectStateProps): UseMultiSelectResult {
  const { options, filter, loading = false, error = false, max, closeOnSelect = false } = props;
  const listId = `${React.useId()}-listbox`;
  const known = useKnownOptions(options);
  const [values, setValues] = useControllableState<string[]>(
    props.value,
    props.defaultValue ?? NO_VALUES,
    props.onValueChange,
  );
  const [inputValue, setInputValue] = useControllableState<string>(
    props.inputValue,
    props.defaultInputValue ?? "",
    props.onInputChange,
  );
  const [open, setOpenState] = useOpenState(props);
  const shown = open && !props.disabled;
  const atMax = max !== undefined && values.length >= max;

  const visible = React.useMemo(() => {
    const narrowed =
      filter === null ? [...options] : (filter ?? filterOptions)(options, inputValue);
    return narrowed.map((option) =>
      atMax && !values.includes(option.value) ? { ...option, disabled: true } : option,
    );
  }, [options, filter, inputValue, atMax, values]);
  let status: ComboboxStatus = "ready";
  if (error) status = "error";
  else if (visible.length === 0) status = loading ? "loading" : "empty";

  const toggle = (value: string): void => {
    const option = known.get(value);
    if (!option || option.disabled) return;
    setValues(toggleToken(values, value, max));
    setInputValue("");
    if (closeOnSelect) setOpenState(false);
  };

  const state = React.useRef({ shown, list: null as HTMLElement | null });
  state.current.shown = shown;
  const machine = useMachine(
    (element: HTMLInputElement, handlers) =>
      createCombobox({
        input: element,
        listId,
        isOpen: () => state.current.shown,
        getList: () => state.current.list,
        ...handlers,
      }),
    {
      onOpenChange: (next: boolean) => {
        if (!props.disabled) setOpenState(next);
      },
      onSelect: toggle,
    },
    (instance) => instance.refresh(),
  );
  const listRef = React.useCallback((node: HTMLElement | null) => {
    state.current.list = node;
  }, []);
  const refreshList = React.useCallback(() => machine.instance.current?.refresh(), [machine]);

  return {
    open: shown,
    setOpen: setOpenState,
    inputValue,
    handleInputChange: setInputValue,
    values,
    selected: values.map((value) => known.get(value) ?? { value, label: value }),
    options: visible,
    status,
    toggle,
    remove: (value) => setValues(removeTokenAt(values, values.indexOf(value))),
    removeLast: () => setValues(removeLastToken(values)),
    listId,
    inputRef: machine.ref,
    listRef,
    refreshList,
  };
}
