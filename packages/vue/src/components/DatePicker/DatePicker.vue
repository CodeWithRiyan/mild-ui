<!-- packages/vue/src/components/DatePicker/DatePicker.vue -->
<script setup lang="ts">
import { computed, ref, type ComponentPublicInstance } from "vue";
import {
  datePlaceholder,
  parseISODate,
  toISODate,
  type PlainDate,
} from "@mild-ui/primitives/calendar";
import { useControllable } from "../../composables/useControllable";
import Popover from "../Popover/Popover.vue";
import PopoverTrigger from "../Popover/PopoverTrigger.vue";
import PopoverContent from "../Popover/PopoverContent.vue";
import CalendarView from "../Calendar/CalendarView.vue";
import { toConstraints, useDateField } from "../Calendar/shared";
import { CalendarIcon } from "../icons";
import type { DatePickerProps } from "../../types/date-time";

// A text field for a date (`v-model`, an ISO date or `null`), typed in the locale's order
// ("1/31/2025" in en-US, "31/1/2025" in id-ID, any separators, or ISO) and read when the field
// is left or on Enter; a text that is not an available date marks the field invalid and keeps
// the value. The button opens a calendar (a dialog: focus moved in and kept there, Escape closes
// it, focus back on the button) on the value's month with focus on its day; picking a day
// closes it. Attributes (`aria-label`, `id`, `class`, ...) go to the input.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<DatePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
  open: undefined,
  defaultOpen: false,
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  locale: undefined,
  timeZone: undefined,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  buttonLabel: "Choose date",
  placeholder: undefined,
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string | null): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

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
// Each opening starts the calendar over on the value's month.
const opening = ref(0);
const constraints = computed(() => toConstraints(props.min, props.max, props.isDateDisabled));
const field = useDateField(
  () => state.value.value,
  () => props.locale,
  () => constraints.value,
);
const date = computed(() => parseISODate(state.value.value));
const calendar = ref<ComponentPublicInstance | null>(null);
// The calendar is mounted (in the popover, hidden) whenever the popover asks.
const tabStop = () =>
  (calendar.value!.$el as HTMLElement).querySelector<HTMLElement>('[data-date][tabindex="0"]');

function openChange(next: boolean): void {
  if (next) opening.value += 1;
  openState.set(next);
}

function commit(): void {
  const read = field.read();
  if (read !== undefined && read !== state.value.value) state.set(read);
}

function pick(picked: PlainDate): void {
  const iso = toISODate(picked);
  field.show(iso);
  if (iso !== state.value.value) state.set(iso);
  openChange(false);
}

function onInput(event: Event): void {
  field.text.value = (event.target as HTMLInputElement).value;
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Enter") commit();
}
</script>

<template>
  <div
    :class="['mild-date-picker', `mild-date-picker--${size}`, ui?.root]"
    :data-invalid="invalid || field.invalid.value ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <input
      type="text"
      autocomplete="off"
      :value="field.text.value"
      :placeholder="placeholder ?? datePlaceholder(locale)"
      :aria-invalid="invalid || field.invalid.value ? 'true' : undefined"
      :disabled="disabled"
      :readonly="readOnly"
      v-bind="$attrs"
      class="mild-date-picker__field"
      @input="onInput"
      @blur="commit"
      @keydown="onKeydown"
    />
    <Popover
      :open="openState.value.value"
      placement="bottom-end"
      trap-focus
      @update:open="openChange"
    >
      <PopoverTrigger>
        <button
          type="button"
          :aria-label="buttonLabel"
          :disabled="disabled || readOnly"
          :class="['mild-date-picker__trigger', ui?.trigger]"
        >
          <CalendarIcon />
        </button>
      </PopoverTrigger>
      <PopoverContent :class="['mild-date-picker__popover', ui?.popover]" :initial-focus="tabStop">
        <CalendarView
          :key="opening"
          ref="calendar"
          :anchor="date"
          :selection="{ start: date, end: date }"
          :constraints="constraints"
          :locale="locale"
          :time-zone="timeZone"
          :ui="ui?.calendar"
          @select="pick"
        />
      </PopoverContent>
    </Popover>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value ?? ''" />
  </div>
</template>
