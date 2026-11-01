import { computed, ref, type ComputedRef, type Ref } from "vue";
import { createCombobox, filterOptions } from "@mild-ui/primitives/combobox";
import { removeLastToken, removeTokenAt, toggleToken } from "@mild-ui/primitives/tags";
import type { MultiSelectOption, MultiSelectStateProps } from "../types/multi-select";
import type { ComboboxStatus } from "./useCombobox";
import { useControllableState } from "./useControllableState";
import { useId } from "./useId";
import { useMachine } from "./useMachine";

const NO_VALUES: string[] = [];

export interface MultiSelectEmitters {
  value: (value: string[]) => void;
  inputValue: (inputValue: string) => void;
  open: (open: boolean) => void;
}

export interface UseMultiSelectResult {
  open: ComputedRef<boolean>;
  setOpen: (open: boolean) => void;
  inputValue: ComputedRef<string>;
  handleInputChange: (text: string) => void;
  values: ComputedRef<string[]>;
  /** The selected options in selection order (a value without a known option keeps its value as label). */
  selected: ComputedRef<MultiSelectOption[]>;
  /** Options after filtering; those that cannot be picked any more are disabled. */
  options: ComputedRef<MultiSelectOption[]>;
  status: ComputedRef<ComboboxStatus>;
  toggle: (value: string) => void;
  remove: (value: string) => void;
  /** Backspace in an empty field. */
  removeLast: () => void;
  listId: string;
  inputRef: Ref<HTMLInputElement | null>;
  listRef: Ref<HTMLElement | null>;
  refreshList: () => void;
}

/**
 * State and keyboard wiring of a multi-select, without markup. The keyboard model (Arrow, Enter,
 * Escape, `aria-activedescendant`) is the combobox primitive's; picking an option toggles it and
 * keeps the list open, so several can be chosen in a row.
 */
export function useMultiSelect(
  props: MultiSelectStateProps,
  emit: MultiSelectEmitters,
): UseMultiSelectResult {
  const listId = `${useId()}-listbox`;
  // Remembers every option seen, so a chip keeps its label after an async search replaced the list.
  const known = new Map<string, MultiSelectOption>();
  const rememberOptions = (): void => {
    for (const option of props.options) known.set(option.value, option);
  };
  rememberOptions();

  const selection = useControllableState<string[]>(
    () => props.modelValue,
    props.defaultValue ?? NO_VALUES,
    emit.value,
  );
  const text = useControllableState<string>(
    () => props.inputValue,
    props.defaultInputValue ?? "",
    emit.inputValue,
  );
  const openState = useControllableState<boolean>(
    () => props.open,
    Boolean(props.defaultOpen),
    emit.open,
  );
  const open = computed(() => openState.state.value && !props.disabled);
  const values = selection.state;
  const atMax = computed(() => props.max !== undefined && values.value.length >= props.max);

  const options = computed(() => {
    rememberOptions();
    const narrowed =
      props.filter === null
        ? [...props.options]
        : (props.filter ?? filterOptions)(props.options, text.state.value);
    return narrowed.map((option) =>
      atMax.value && !values.value.includes(option.value) ? { ...option, disabled: true } : option,
    );
  });
  const status = computed<ComboboxStatus>(() => {
    if (props.error) return "error";
    if (options.value.length > 0) return "ready";
    return props.loading ? "loading" : "empty";
  });
  const selected = computed(() => {
    rememberOptions();
    return values.value.map((value) => known.get(value) ?? { value, label: value });
  });

  function toggle(value: string): void {
    const option = known.get(value);
    if (!option || option.disabled) return;
    selection.set(toggleToken(values.value, value, props.max));
    text.set("");
    if (props.closeOnSelect) openState.set(false);
  }

  const inputRef = ref<HTMLInputElement | null>(null);
  const listRef = ref<HTMLElement | null>(null);
  const machine = useMachine(
    inputRef,
    (element: HTMLInputElement, handlers) =>
      createCombobox({
        input: element,
        listId,
        isOpen: () => open.value,
        getList: () => listRef.value,
        ...handlers,
      }),
    () => ({
      onOpenChange: (next: boolean) => {
        if (!props.disabled) openState.set(next);
      },
      onSelect: toggle,
    }),
    (instance) => instance.refresh(),
  );

  return {
    open,
    setOpen: openState.set,
    inputValue: text.state,
    handleInputChange: text.set,
    values,
    selected,
    options,
    status,
    toggle,
    remove: (value) => selection.set(removeTokenAt(values.value, values.value.indexOf(value))),
    removeLast: () => selection.set(removeLastToken(values.value)),
    listId,
    inputRef,
    listRef,
    refreshList: () => machine.instance.value?.refresh(),
  };
}
