import { computed, ref, type ComputedRef, type Ref } from "vue";
import { createCombobox, filterOptions } from "@mild-ui/primitives/combobox";
import type { ComboboxOption, ComboboxStateProps } from "../types/combobox";
import { useControllableState } from "./useControllableState";
import { useId } from "./useId";
import { useMachine } from "./useMachine";

export type ComboboxStatus = "error" | "loading" | "empty" | "ready";

export interface ComboboxEmitters {
  value: (value: string | null) => void;
  inputValue: (inputValue: string) => void;
  open: (open: boolean) => void;
}

export interface UseComboboxResult {
  /** Whether the list is shown (closed while `disabled`). */
  open: ComputedRef<boolean>;
  setOpen: (open: boolean) => void;
  /** Text in the input. */
  inputValue: ComputedRef<string>;
  /** The user typed: update the text, drop the selection. The list opens through the keyboard model. */
  handleInputChange: (text: string) => void;
  /** The input lost focus: unless custom values are allowed, the text snaps back to the selection. */
  handleBlur: () => void;
  /** Selected value, or `null`. */
  value: ComputedRef<string | null>;
  selectedOption: ComputedRef<ComboboxOption | null>;
  /** Options after filtering by the text. */
  options: ComputedRef<ComboboxOption[]>;
  /** What the list shows: the options, or a message in place of them. */
  status: ComputedRef<ComboboxStatus>;
  select: (value: string) => void;
  clear: () => void;
  /** Id for the listbox, wired to the input's `aria-controls`. */
  listId: string;
  /** Bind to the input element: the combobox keyboard model attaches to it. */
  inputRef: Ref<HTMLInputElement | null>;
  /** Set to the `role="listbox"` element. */
  listRef: Ref<HTMLElement | null>;
  /** Call after the list rendered so the active option and `aria-*` stay in sync. */
  refreshList: () => void;
}

/**
 * State and keyboard wiring of a combobox, without any markup: bring your own input and list.
 * `Combobox` is built on it. The keyboard model (Arrow, Enter, Escape, Tab, `aria-activedescendant`)
 * comes from `@mild-ui/primitives/combobox`.
 */
export function useCombobox(props: ComboboxStateProps, emit: ComboboxEmitters): UseComboboxResult {
  const listId = `${useId()}-listbox`;
  // Remembers every option seen, so a selected option keeps its label after an async search
  // replaced the list.
  const known = new Map<string, ComboboxOption>();
  const rememberOptions = (): void => {
    for (const option of props.options) known.set(option.value, option);
  };
  rememberOptions();

  const selection = useControllableState<string | null>(
    () => props.modelValue,
    props.defaultValue ?? null,
    emit.value,
  );
  const selectedOption = computed(() => {
    rememberOptions();
    return selection.state.value === null ? null : (known.get(selection.state.value) ?? null);
  });
  const text = useControllableState<string>(
    () => props.inputValue,
    props.defaultInputValue ?? selectedOption.value?.label ?? "",
    emit.inputValue,
  );
  const openState = useControllableState<boolean>(
    () => props.open,
    Boolean(props.defaultOpen),
    emit.open,
  );
  const open = computed(() => openState.state.value && !props.disabled);

  const options = computed(() => {
    const showsAll =
      selectedOption.value !== null && text.state.value === selectedOption.value.label;
    const query = showsAll ? "" : text.state.value;
    if (props.filter === null) return [...props.options];
    return (props.filter ?? filterOptions)(props.options, query);
  });
  const status = computed<ComboboxStatus>(() => {
    if (props.error) return "error";
    if (options.value.length > 0) return "ready";
    return props.loading ? "loading" : "empty";
  });

  function select(next: string): void {
    const option = known.get(next);
    if (!option || option.disabled) return;
    selection.set(next);
    text.set(option.label);
    openState.set(false);
  }
  function handleInputChange(value: string): void {
    text.set(value);
    if (selection.state.value !== null && value !== selectedOption.value?.label) {
      selection.set(null);
    }
  }
  function handleBlur(): void {
    if (!props.allowCustomValue) text.set(selectedOption.value?.label ?? "");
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
      onSelect: select,
    }),
    (instance) => instance.refresh(),
  );

  return {
    open,
    setOpen: openState.set,
    inputValue: text.state,
    handleInputChange,
    handleBlur,
    value: selection.state,
    selectedOption,
    options,
    status,
    select,
    clear: () => {
      selection.set(null);
      text.set("");
    },
    listId,
    inputRef,
    listRef,
    refreshList: () => machine.instance.value?.refresh(),
  };
}
