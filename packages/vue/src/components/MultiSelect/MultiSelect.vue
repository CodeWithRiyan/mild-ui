<!-- packages/vue/src/components/MultiSelect/MultiSelect.vue -->
<script setup lang="ts">
import { computed, onMounted, onUpdated, ref, useAttrs } from "vue";
import { createCombobox, type ComboboxInstance } from "@mild-ui/primitives/combobox";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { useId } from "../../composables/useId";
import { CheckIcon, ChevronDownIcon } from "../icons";
import Tag from "../Tag/Tag.vue";
import ComboboxList from "../Combobox/ComboboxList.vue";
import { defaultFilter } from "../Combobox/shared";
import type { ComboboxOption, MultiSelectProps } from "../../types/composite";

// Several values picked from `options` (`v-model`, an array): a combobox whose listbox is
// aria-multiselectable, the values shown before the input as tags with a "Remove" button.
// Typing filters; Enter or a click toggles the active option and leaves the list open; Escape
// closes it; Backspace in the empty input removes the last value. Behaviour from
// `@mild-ui/primitives/combobox`. Attributes go to the input.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<MultiSelectProps>(), {
  modelValue: undefined,
  defaultValue: () => [],
  open: undefined,
  defaultOpen: false,
  filter: undefined,
  emptyMessage: "No results",
  listLabel: undefined,
  tagsLabel: "Selected",
  max: undefined,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string[]): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
  /** The text, as the user types. */
  (e: "inputValueChange", text: string): void;
}>();

const attrs = useAttrs();
const state = useControllable<string[]>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const openState = useControllable(
  () => props.open,
  props.defaultOpen,
  (next) => emit("update:open", next),
);
const text = ref("");
const root = ref<HTMLDivElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const listboxId = `${useId()}-listbox`;
const full = computed(() => props.max !== undefined && state.value.value.length >= props.max);
const visible = computed(() =>
  props.options
    .filter((option: ComboboxOption) => (props.filter ?? defaultFilter)(option, text.value))
    .map((option) =>
      full.value && !state.value.value.includes(option.value)
        ? { ...option, disabled: true }
        : option,
    ),
);

function type(next: string): void {
  text.value = next;
  emit("inputValueChange", next);
}

function toggle(picked: string): void {
  // Past `max` the other options are disabled, so a pick is always allowed here.
  const current = state.value.value;
  state.set(
    current.includes(picked) ? current.filter((entry) => entry !== picked) : [...current, picked],
  );
  type("");
}

function remove(removed: string): void {
  state.set(state.value.value.filter((entry) => entry !== removed));
  input.value?.focus();
}

function sync(instance: ComboboxInstance): void {
  instance.setDisabled(props.disabled || props.readOnly);
  instance.setOpen(openState.value.value);
}

const { instance: combobox } = useMachine(
  root,
  (element, options) =>
    createCombobox({
      input: element.querySelector<HTMLInputElement>(".mild-multi-select__input")!,
      listbox: element.querySelector<HTMLElement>('[role="listbox"]')!,
      trigger: element.querySelector<HTMLElement>(".mild-multi-select__trigger"),
      multiple: true,
      ...options,
    }),
  () => ({
    disabled: props.disabled || props.readOnly,
    onInputChange: type,
    onSelect: toggle,
    onOpenChange: openState.set,
    onBackspaceEmpty: () => {
      if (state.value.value.length > 0) state.set(state.value.value.slice(0, -1));
    },
  }),
  sync,
);

// The options are re-read once they are rendered (the sync above also runs right inside the
// primitive's callbacks, before the DOM is patched).
onMounted(() => combobox.value?.refresh());
onUpdated(() => combobox.value?.refresh());

const labelOf = (entry: string) =>
  props.options.find((option) => option.value === entry)?.label ?? entry;
const label = computed(
  () => props.listLabel ?? (attrs["aria-label"] as string | undefined) ?? "Suggestions",
);
const emptyText = computed(() =>
  openState.value.value && visible.value.length === 0 ? props.emptyMessage : "",
);
</script>

<template>
  <div
    ref="root"
    :class="['mild-multi-select', `mild-multi-select--${size}`, ui?.root]"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <ul
      v-if="state.value.value.length > 0"
      :aria-label="tagsLabel"
      :class="['mild-multi-select__tags', ui?.tags]"
    >
      <li v-for="entry in state.value.value" :key="entry">
        <Tag
          size="sm"
          closable
          :disabled="disabled || readOnly"
          :class="ui?.tag"
          @close="remove(entry)"
          >{{ labelOf(entry) }}</Tag
        >
      </li>
    </ul>
    <!-- The primitive keeps these up to date; rendered too for the server markup. -->
    <input
      ref="input"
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
      class="mild-multi-select__input"
      @input="type(($event.target as HTMLInputElement).value)"
    />
    <button
      type="button"
      tabindex="-1"
      aria-label="Show suggestions"
      :aria-expanded="openState.value.value ? 'true' : 'false'"
      :aria-controls="listboxId"
      :disabled="disabled || readOnly"
      :class="['mild-multi-select__trigger', ui?.trigger]"
    >
      <ChevronDownIcon />
    </button>
    <div :class="['mild-multi-select__content', ui?.content]" :hidden="!openState.value.value">
      <ComboboxList
        :id="listboxId"
        block="mild-multi-select"
        :label="label"
        :options="visible"
        :all-options="options"
        :is-selected="(entry: string) => state.value.value.includes(entry)"
        multiselectable
        :ui="ui"
      >
        <template #option="{ option }">
          <CheckIcon class="mild-multi-select__check" />{{ option.label }}
        </template>
      </ComboboxList>
      <div :class="['mild-multi-select__empty', ui?.empty]" role="status">{{ emptyText }}</div>
    </div>
    <template v-if="name !== undefined">
      <input
        v-for="entry in state.value.value"
        :key="entry"
        type="hidden"
        :name="name"
        :value="entry"
      />
    </template>
  </div>
</template>
