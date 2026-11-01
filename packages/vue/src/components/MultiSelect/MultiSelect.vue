<!-- packages/vue/src/components/MultiSelect/MultiSelect.vue -->
<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import { cn } from "../../utils/cn";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { useId } from "../../composables/useId";
import { useMultiSelect } from "../../composables/useMultiSelect";
import ComboboxPanel from "../Combobox/ComboboxPanel.vue";
import { ChevronDownIcon } from "../icons";
import Portal from "../Portal/Portal.vue";
import { Tag } from "../Tag";
import type { MultiSelectProps } from "../../types/multi-select";

// Select several options (APG combobox with a multi-selectable listbox). Typing filters the
// options, Arrow keys move through them, Enter toggles the active one and the list stays open.
// Backspace in the empty field removes the last chip. For async options pass the fetched list,
// `:filter="null"`, `loading` and `error`.
// `class` and `style` go on the field; every other attribute (aria-label, ...) on the input.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<MultiSelectProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  inputValue: undefined,
  defaultInputValue: undefined,
  open: undefined,
  defaultOpen: false,
  filter: undefined,
  loading: false,
  error: false,
  max: undefined,
  closeOnSelect: false,
  disabled: false,
  formatResultCount: defaultFormatResultCount,
  size: "md",
  invalid: false,
  placeholder: undefined,
  name: undefined,
  id: undefined,
  required: false,
  emptyMessage: "No results",
  loadingMessage: "Loading…",
  errorMessage: "Could not load the options",
  listLabel: undefined,
  toggleLabel: "Toggle options",
  removeLabel: "Remove",
  container: null,
});

const emit = defineEmits<{
  /** `v-model`: the selected values. */
  (e: "update:modelValue", value: string[]): void;
  /** `v-model:input-value`: the text typed to narrow the options. */
  (e: "update:inputValue", inputValue: string): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

const attrs = useAttrs();
const fieldAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style")),
);

const generatedId = useId();
const inputId = computed(() => props.id ?? generatedId);
const wrapper = ref<HTMLDivElement | null>(null);
const select = useMultiSelect(props, {
  value: (value) => emit("update:modelValue", value),
  inputValue: (inputValue) => emit("update:inputValue", inputValue),
  open: (open) => emit("update:open", open),
});
const { inputRef, listRef, listId, open, inputValue, options, values, selected } = select;

const message = computed(() => {
  if (select.status.value === "error") return props.errorMessage;
  if (select.status.value === "loading") return props.loadingMessage;
  return select.status.value === "empty" ? props.emptyMessage : null;
});
const announcement = computed(() => message.value ?? props.formatResultCount(options.value.length));

const getWrapper = (): HTMLElement | null => wrapper.value;
function setList(element: HTMLElement | null): void {
  listRef.value = element;
}
function toggleList(): void {
  select.setOpen(!open.value);
  inputRef.value?.focus();
}
function focusInput(event: MouseEvent): void {
  if (event.target !== event.currentTarget) return;
  event.preventDefault();
  inputRef.value?.focus();
}
function handleKeydown(event: KeyboardEvent): void {
  if (event.key === "Backspace" && inputValue.value === "" && values.value.length > 0) {
    select.removeLast();
  }
}
</script>

<template>
  <div
    ref="wrapper"
    :class="
      cn(
        'mild-multi-select',
        `mild-multi-select--${size}`,
        invalid && 'mild-multi-select--invalid',
        disabled && 'mild-multi-select--disabled',
        fieldAttrs.class as string,
      )
    "
    :style="fieldAttrs.style as string"
    @mousedown="focusInput"
  >
    <div class="mild-multi-select__chips">
      <Tag
        v-for="option in selected"
        :key="option.value"
        size="sm"
        :disabled="disabled"
        :closable="!disabled"
        :close-label="removeLabel"
        @close="select.remove(option.value)"
      >
        {{ option.label }}
      </Tag>
      <input
        v-bind="inputAttrs"
        :id="inputId"
        ref="inputRef"
        type="text"
        class="mild-multi-select__input"
        :value="inputValue"
        :placeholder="values.length === 0 ? placeholder : undefined"
        :required="(required && values.length === 0) || undefined"
        :disabled="disabled"
        :aria-invalid="invalid || undefined"
        @input="select.handleInputChange(($event.target as HTMLInputElement).value)"
        @keydown="handleKeydown"
      />
    </div>
    <button
      type="button"
      tabindex="-1"
      :disabled="disabled"
      class="mild-multi-select__toggle"
      :aria-label="toggleLabel"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      @mousedown.prevent
      @click="toggleList"
    >
      <ChevronDownIcon />
    </button>
    <template v-if="name">
      <input v-for="value in values" :key="value" type="hidden" :name="name" :value="value" />
    </template>
  </div>
  <span role="status" aria-live="polite" class="mild-combobox__announcer">
    {{ open ? announcement : "" }}
  </span>
  <Portal v-if="open" :container="container">
    <ComboboxPanel
      :list-id="listId"
      :labelled-by="inputId"
      :list-label="listLabel"
      :options="options"
      :selected-value="null"
      :selected-values="values"
      :busy="loading"
      :message="message"
      :is-error="select.status.value === 'error'"
      :get-reference="getWrapper"
      :set-list="setList"
      :notify-rendered="select.refreshList"
      @dismiss="select.setOpen(false)"
    />
  </Portal>
</template>
