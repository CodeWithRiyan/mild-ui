import * as React from "react";
import { createCombobox, filterOptions } from "@mild-ui/primitives/combobox";
import type { ComboboxOption, ComboboxStateProps } from "../types";
import { useControllableState } from "./useControllableState";
import { useMachine } from "./useMachine";
import { useOpenState } from "./useOpenState";

export type ComboboxStatus = "error" | "loading" | "empty" | "ready";

export interface UseComboboxResult {
  /** Whether the list is shown (closed while `disabled`). */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Text in the input. */
  inputValue: string;
  /** The user typed: update the text, drop the selection and open the list. */
  handleInputChange: (text: string) => void;
  /** The input lost focus: unless custom values are allowed, the text snaps back to the selection. */
  handleBlur: () => void;
  /** Selected value, or `null`. */
  value: string | null;
  selectedOption: ComboboxOption | null;
  /** Options after filtering by the text. */
  options: ComboboxOption[];
  /** What the list shows: the options, or a message in place of them. */
  status: ComboboxStatus;
  select: (value: string) => void;
  clear: () => void;
  /** Id for the listbox, wired to the input's `aria-controls`. */
  listId: string;
  /** Put on the input: the combobox keyboard model binds to it. */
  inputRef: React.RefCallback<HTMLInputElement>;
  /** Put on the `role="listbox"` element. */
  listRef: React.RefCallback<HTMLElement>;
  /** Call after the list rendered so the active option and `aria-*` stay in sync. */
  refreshList: () => void;
}

export function useKnownOptions(options: readonly ComboboxOption[]): Map<string, ComboboxOption> {
  // Remembers every option seen, so a selected option keeps its label after an async search
  // replaced the list.
  const known = React.useRef(new Map<string, ComboboxOption>());
  for (const option of options) known.current.set(option.value, option);
  return known.current;
}

/**
 * State and keyboard wiring of a combobox, without any markup: bring your own input and list.
 * `Combobox` is built on it. The keyboard model (Arrow, Enter, Escape, Tab, `aria-activedescendant`)
 * comes from `@mild-ui/primitives/combobox`.
 */
export function useCombobox(props: ComboboxStateProps): UseComboboxResult {
  const { options, filter, loading = false, error = false, allowCustomValue = false } = props;
  const listId = `${React.useId()}-listbox`;
  const known = useKnownOptions(options);
  const [value, setValue] = useControllableState<string | null>(
    props.value,
    props.defaultValue ?? null,
    props.onValueChange,
  );
  const selectedOption = value === null ? null : (known.get(value) ?? null);
  const [inputValue, setInputValue] = useControllableState<string>(
    props.inputValue,
    props.defaultInputValue ?? selectedOption?.label ?? "",
    props.onInputChange,
  );
  const [open, setOpenState] = useOpenState(props);
  const shown = open && !props.disabled;

  const showsAll = selectedOption !== null && inputValue === selectedOption.label;
  const query = showsAll ? "" : inputValue;
  const visible = React.useMemo(
    () => (filter === null ? [...options] : (filter ?? filterOptions)(options, query)),
    [options, filter, query],
  );
  let status: ComboboxStatus = "ready";
  if (error) status = "error";
  else if (visible.length === 0) status = loading ? "loading" : "empty";

  const select = (next: string): void => {
    const option = known.get(next);
    if (!option || option.disabled) return;
    setValue(next);
    setInputValue(option.label);
    setOpenState(false);
  };
  const handleInputChange = (text: string): void => {
    setInputValue(text);
    if (value !== null && text !== selectedOption?.label) setValue(null);
  };
  const handleBlur = (): void => {
    if (!allowCustomValue) setInputValue(selectedOption?.label ?? "");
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
      onSelect: select,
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
    handleInputChange,
    handleBlur,
    value,
    selectedOption,
    options: visible,
    status,
    select,
    clear: () => {
      setValue(null);
      setInputValue("");
    },
    listId,
    inputRef: machine.ref,
    listRef,
    refreshList,
  };
}
