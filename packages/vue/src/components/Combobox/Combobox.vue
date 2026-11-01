<!-- packages/vue/src/components/Combobox/Combobox.vue -->
<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
import { cn } from "../../utils/cn";
import { formatResultCount as defaultFormatResultCount } from "../../utils/result-count";
import { useCombobox } from "../../composables/useCombobox";
import { useId } from "../../composables/useId";
import { ChevronDownIcon } from "../icons";
import Portal from "../Portal/Portal.vue";
import ComboboxPanel from "./ComboboxPanel.vue";
import type { ComboboxProps } from "../../types/combobox";

// Autocomplete field (APG combobox, list autocomplete). Typing filters `options`; Arrow keys move
// through them, Enter picks one, Escape closes the list. Enter with nothing highlighted is left
// alone, so the surrounding form submits. For async options pass the fetched list, `:filter="null"`,
// `loading` and `error`. The count of matches is announced through a live region.
// `class` and `style` go on the field; every other attribute (aria-label, ...) on the input.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ComboboxProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  inputValue: undefined,
  defaultInputValue: undefined,
  open: undefined,
  defaultOpen: false,
  filter: undefined,
  loading: false,
  error: false,
  allowCustomValue: false,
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
  container: null,
});

const emit = defineEmits<{
  /** `v-model`: the selected value, or `null` when cleared. */
  (e: "update:modelValue", value: string | null): void;
  /** `v-model:input-value`: the text in the input. */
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
const combobox = useCombobox(props, {
  value: (value) => emit("update:modelValue", value),
  inputValue: (inputValue) => emit("update:inputValue", inputValue),
  open: (open) => emit("update:open", open),
});
const { inputRef, listRef, listId, open, inputValue, options, value } = combobox;

const message = computed(() => {
  if (combobox.status.value === "error") return props.errorMessage;
  if (combobox.status.value === "loading") return props.loadingMessage;
  return combobox.status.value === "empty" ? props.emptyMessage : null;
});
const announcement = computed(() => message.value ?? props.formatResultCount(options.value.length));
const submitted = computed(() => value.value ?? (props.allowCustomValue ? inputValue.value : ""));

const getWrapper = (): HTMLElement | null => wrapper.value;
function setList(element: HTMLElement | null): void {
  listRef.value = element;
}
function toggle(): void {
  combobox.setOpen(!open.value);
  inputRef.value?.focus();
}
</script>

<template>
  <div
    ref="wrapper"
    :class="
      cn(
        'mild-combobox',
        `mild-combobox--${size}`,
        invalid && 'mild-combobox--invalid',
        disabled && 'mild-combobox--disabled',
        fieldAttrs.class as string,
      )
    "
    :style="fieldAttrs.style as string"
  >
    <input
      v-bind="inputAttrs"
      :id="inputId"
      ref="inputRef"
      type="text"
      class="mild-combobox__input"
      :value="inputValue"
      :placeholder="placeholder"
      :required="required || undefined"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      @input="combobox.handleInputChange(($event.target as HTMLInputElement).value)"
      @blur="combobox.handleBlur"
    />
    <button
      type="button"
      tabindex="-1"
      :disabled="disabled"
      class="mild-combobox__toggle"
      :aria-label="toggleLabel"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      @mousedown.prevent
      @click="toggle"
    >
      <ChevronDownIcon />
    </button>
    <input v-if="name" type="hidden" :name="name" :value="submitted" />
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
      :selected-value="value"
      :busy="loading"
      :message="message"
      :is-error="combobox.status.value === 'error'"
      :get-reference="getWrapper"
      :set-list="setList"
      :notify-rendered="combobox.refreshList"
      @dismiss="combobox.setOpen(false)"
    />
  </Portal>
</template>
