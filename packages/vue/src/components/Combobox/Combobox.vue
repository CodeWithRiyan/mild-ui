<!-- packages/vue/src/components/Combobox/Combobox.vue -->
<script setup lang="ts">
import { computed, onMounted, onUpdated, ref, useAttrs, watch } from "vue";
import { createCombobox, type ComboboxInstance } from "@mild-ui/primitives/combobox";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { useId } from "../../composables/useId";
import { ChevronDownIcon } from "../icons";
import ComboboxList from "./ComboboxList.vue";
import { defaultFilter, findByLabel } from "./shared";
import type { ComboboxOption, ComboboxProps } from "../../types/composite";

// A text input (`role="combobox"`, `v-model` of an option's value or `null`) with a popup
// listbox of `options`, filtered as you type. Behaviour (the ARIA combobox pattern: focus stays
// in the input, the active option is its aria-activedescendant, Down / Up Arrow, Enter, Escape,
// clicks on options) comes from `@mild-ui/primitives/combobox`, built on
// `@mild-ui/primitives/listbox`. Without `allowCustomValue` the value is always an option's
// (leaving the field with other text puts the selected label back; an empty field clears it).
// Attributes (`aria-label`, `id`, `class`, ...) go to the input.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<ComboboxProps>(), {
  modelValue: undefined,
  defaultValue: null,
  open: undefined,
  defaultOpen: false,
  filter: undefined,
  emptyMessage: "No results",
  listLabel: undefined,
  allowCustomValue: false,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string | null): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
  /** The text, as the user types. */
  (e: "inputValueChange", text: string): void;
}>();

const attrs = useAttrs();
const state = useControllable<string | null>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const openState = useControllable(
  () => props.open,
  props.defaultOpen,
  (next) => emit("update:open", next),
);
const labelOf = (selected: string | null) =>
  selected === null
    ? ""
    : (props.options.find((option) => option.value === selected)?.label ??
      (props.allowCustomValue ? selected : ""));
const text = ref(labelOf(state.value.value));
// What filters the list: the typed text; "" (everything) once a value is picked.
const query = ref("");
// A value from the parent shows its label.
watch(
  () => state.value.value,
  (value) => {
    text.value = labelOf(value);
    query.value = "";
  },
);
const listboxId = `${useId()}-listbox`;
const root = ref<HTMLDivElement | null>(null);
const visible = computed(() =>
  props.options.filter((option: ComboboxOption) =>
    (props.filter ?? defaultFilter)(option, query.value),
  ),
);

function type(next: string): void {
  text.value = next;
  query.value = next;
  emit("inputValueChange", next);
}

function setValue(next: string | null): void {
  if (next !== state.value.value) state.set(next);
}

function sync(instance: ComboboxInstance): void {
  instance.setDisabled(props.disabled || props.readOnly);
  instance.setValue(state.value.value);
  instance.setOpen(openState.value.value);
}

const { instance: combobox } = useMachine(
  root,
  (element, options) =>
    createCombobox({
      input: element.querySelector<HTMLInputElement>(".mild-combobox__input")!,
      listbox: element.querySelector<HTMLElement>('[role="listbox"]')!,
      trigger: element.querySelector<HTMLElement>(".mild-combobox__trigger"),
      ...options,
    }),
  () => ({
    value: state.value.value,
    allowCustomValue: props.allowCustomValue,
    disabled: props.disabled || props.readOnly,
    onInputChange: type,
    onSelect: (picked: string) => {
      text.value = labelOf(picked);
      query.value = "";
      setValue(picked);
    },
    onCommit: (typed: string) => {
      const match = findByLabel(props.options, typed);
      text.value = match ? match.label : typed;
      query.value = "";
      setValue(match ? match.value : typed);
    },
    onOpenChange: openState.set,
  }),
  sync,
);

// The options are re-read once they are rendered (the sync above also runs right inside the
// primitive's callbacks, before the DOM is patched).
onMounted(() => combobox.value?.refresh());
onUpdated(() => combobox.value?.refresh());

function onInput(event: Event): void {
  type((event.target as HTMLInputElement).value);
}

function leave(): void {
  query.value = "";
  const typed = text.value.trim();
  if (typed === "") {
    setValue(null);
    return;
  }
  const match = findByLabel(props.options, typed);
  if (match) {
    text.value = match.label;
    setValue(match.value);
  } else if (props.allowCustomValue) {
    setValue(typed);
  } else {
    text.value = labelOf(state.value.value);
  }
}

const emptyText = computed(() =>
  openState.value.value && visible.value.length === 0 ? props.emptyMessage : "",
);
const label = computed(
  () => props.listLabel ?? (attrs["aria-label"] as string | undefined) ?? "Suggestions",
);
</script>

<template>
  <div
    ref="root"
    :class="['mild-combobox', `mild-combobox--${size}`, ui?.root]"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <!-- The primitive keeps these up to date; rendered too for the server markup. -->
    <input
      type="text"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="openState.value.value ? 'true' : 'false'"
      :aria-controls="listboxId"
      autocomplete="off"
      :value="text"
      :disabled="disabled"
      :readonly="readOnly"
      :aria-invalid="invalid ? 'true' : undefined"
      v-bind="$attrs"
      class="mild-combobox__input"
      @input="onInput"
      @blur="leave"
    />
    <button
      type="button"
      tabindex="-1"
      aria-label="Show suggestions"
      :aria-expanded="openState.value.value ? 'true' : 'false'"
      :aria-controls="listboxId"
      :disabled="disabled || readOnly"
      :class="['mild-combobox__trigger', ui?.trigger]"
    >
      <ChevronDownIcon />
    </button>
    <div :class="['mild-combobox__content', ui?.content]" :hidden="!openState.value.value">
      <ComboboxList
        :id="listboxId"
        block="mild-combobox"
        :label="label"
        :options="visible"
        :all-options="options"
        :is-selected="(option: string) => option === state.value.value"
        :ui="ui"
      />
      <div :class="['mild-combobox__empty', ui?.empty]" role="status">{{ emptyText }}</div>
    </div>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value ?? ''" />
  </div>
</template>
