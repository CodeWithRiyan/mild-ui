<!-- packages/vue/src/components/DateRangePicker/DateRangePicker.vue -->
<script setup lang="ts">
import { computed, ref, type ComponentPublicInstance } from "vue";
import {
  compareDates,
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
import { toConstraints, useDateField, type DateField } from "../Calendar/shared";
import { CalendarIcon } from "../icons";
import type { DateRange, DateRangePickerProps } from "../../types/date-time";

// A range of dates (`v-model`, `{ start, end }` of ISO dates or `null`): a group (name it with
// `aria-label`) of a start field and an end field, typed like a DatePicker's, and a button that
// opens a calendar. In the calendar the first pick is the start; the next, on the same day or
// later, is the end and closes it (an earlier day starts over). A start typed after the end
// clears the end; an end typed before the start is invalid. Attributes go to the group.
const props = withDefaults(defineProps<DateRangePickerProps>(), {
  modelValue: undefined,
  defaultValue: () => ({ start: null, end: null }),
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
  startLabel: "Start date",
  endLabel: "End date",
  buttonLabel: "Choose dates",
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: DateRange): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

const state = useControllable<DateRange>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const openState = useControllable(
  () => props.open,
  props.defaultOpen,
  (next) => emit("update:open", next),
);
const opening = ref(0);
const constraints = computed(() => toConstraints(props.min, props.max, props.isDateDisabled));
const startField = useDateField(
  () => state.value.value.start,
  () => props.locale,
  () => constraints.value,
);
const endField = useDateField(
  () => state.value.value.end,
  () => props.locale,
  () => constraints.value,
);
const endBeforeStart = ref(false);
const start = computed(() => parseISODate(state.value.value.start));
const end = computed(() => parseISODate(state.value.value.end));
const calendar = ref<ComponentPublicInstance | null>(null);
// The calendar is mounted (in the popover, hidden) whenever the popover asks.
const tabStop = () =>
  (calendar.value!.$el as HTMLElement).querySelector<HTMLElement>('[data-date][tabindex="0"]');

function change(next: DateRange): void {
  const current = state.value.value;
  if (next.start !== current.start || next.end !== current.end) state.set(next);
}

function openChange(next: boolean): void {
  if (next) opening.value += 1;
  openState.set(next);
}

function commitStart(): void {
  const read = startField.read();
  if (read === undefined) return;
  const current = state.value.value;
  const after = read !== null && current.end !== null && read > current.end;
  change({ start: read, end: after ? null : current.end });
}

function commitEnd(): void {
  const read = endField.read();
  if (read === undefined) return;
  const current = state.value.value;
  const before = read !== null && current.start !== null && read < current.start;
  endBeforeStart.value = before;
  if (!before) change({ start: current.start, end: read });
}

function pick(date: PlainDate): void {
  const iso = toISODate(date);
  endBeforeStart.value = false;
  if (start.value && !end.value && compareDates(date, start.value) >= 0) {
    endField.show(iso);
    change({ start: state.value.value.start, end: iso });
    openChange(false);
  } else {
    startField.show(iso);
    endField.show(null);
    change({ start: iso, end: null });
  }
}

const anyInvalid = computed(
  () => props.invalid || startField.invalid.value || endField.invalid.value || endBeforeStart.value,
);

const fieldBindings = (field: DateField, label: string, fieldInvalid: boolean) => ({
  type: "text",
  autocomplete: "off",
  value: field.text.value,
  placeholder: datePlaceholder(props.locale),
  "aria-label": label,
  "aria-invalid": props.invalid || fieldInvalid ? ("true" as const) : undefined,
  disabled: props.disabled,
  readonly: props.readOnly,
  class: ["mild-date-range-picker__field", props.ui?.field],
  onInput: (event: Event) => {
    field.text.value = (event.target as HTMLInputElement).value;
  },
});
const onEnter = (commit: () => void) => (event: KeyboardEvent) => {
  if (event.key === "Enter") commit();
};
</script>

<template>
  <div
    role="group"
    :class="['mild-date-range-picker', `mild-date-range-picker--${size}`]"
    :data-invalid="anyInvalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <input
      v-bind="fieldBindings(startField, startLabel, startField.invalid.value)"
      @blur="commitStart"
      @keydown="onEnter(commitStart)($event)"
    />
    <span class="mild-date-range-picker__separator" aria-hidden="true">–</span>
    <input
      v-bind="fieldBindings(endField, endLabel, endField.invalid.value || endBeforeStart)"
      @blur="commitEnd"
      @keydown="onEnter(commitEnd)($event)"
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
          :class="['mild-date-range-picker__trigger', ui?.trigger]"
        >
          <CalendarIcon />
        </button>
      </PopoverTrigger>
      <PopoverContent
        :class="['mild-date-range-picker__popover', ui?.popover]"
        :initial-focus="tabStop"
      >
        <CalendarView
          :key="opening"
          ref="calendar"
          :anchor="start"
          :selection="{ start, end }"
          range
          :constraints="constraints"
          :locale="locale"
          :time-zone="timeZone"
          :ui="ui?.calendar"
          @select="pick"
        />
      </PopoverContent>
    </Popover>
    <template v-if="name !== undefined">
      <input type="hidden" :name="name" :value="state.value.value.start ?? ''" />
      <input type="hidden" :name="name" :value="state.value.value.end ?? ''" />
    </template>
  </div>
</template>
