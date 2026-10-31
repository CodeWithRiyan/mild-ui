<!-- packages/vue/src/components/DateTimePicker/DateTimePicker.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { calendarLabels, formatIsoDay, toCalendarDay } from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import { formatIsoTime, toTimeValue } from "@mild-ui/primitives/time";
import PickerShell from "../DatePicker/PickerShell.vue";
import DateTimePanel from "./DateTimePanel.vue";
import type { DateTimePickerProps } from "../../types/date-picker";

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };

const props = withDefaults(defineProps<DateTimePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
  minuteStep: undefined,
  hour12: undefined,
  formatOptions: undefined,
  locale: "en-US",
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  firstDayOfWeek: undefined,
  dir: undefined,
  defaultMonth: undefined,
  today: undefined,
  size: "md",
  placeholder: undefined,
  disabled: false,
  invalid: false,
  name: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
  defaultOpen: false,
  open: undefined,
  labels: undefined,
  triggerClass: undefined,
  clearable: false,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: Date | null): void;
  /** Fired when the user picks a day or a time, or clears the value (`null`). */
  (e: "change", value: Date | null): void;
  /** `v-model:open` */
  (e: "update:open", value: boolean): void;
}>();

/**
 * A button that opens a calendar and a time field to pick a date and a time of day. The day is a
 * local calendar day and the time is a local time, so the result does not shift with the time
 * zone. The popup stays open while you adjust both; Done, Escape or a press outside closes it. A
 * value is reported as soon as a day is chosen (at 00:00 until a time is set). With `name`, a
 * hidden input submits it as local ISO text, `2024-03-09T14:30`.
 */
const internal = ref<Date | null>(props.defaultValue);
const current = computed(() =>
  props.modelValue === undefined ? internal.value : props.modelValue,
);
const text = computed(() => ({ ...calendarLabels(props.locale), ...props.labels }));
const display = computed(() =>
  current.value
    ? formatDate(current.value, props.locale, {
        ...(props.formatOptions ?? DEFAULT_FORMAT),
        ...(props.hour12 !== undefined && { hour12: props.hour12 }),
      })
    : null,
);
const hidden = computed(() =>
  current.value
    ? `${formatIsoDay(toCalendarDay(current.value))}T${formatIsoTime(toTimeValue(current.value))}`
    : "",
);

function commit(next: Date | null): void {
  if (props.modelValue === undefined) internal.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}
</script>

<template>
  <PickerShell
    :labels="text"
    :display="display"
    :hidden-value="hidden"
    :clearable="clearable"
    :size="size"
    :placeholder="placeholder ?? text.dateTimePlaceholder"
    :disabled="disabled"
    :invalid="invalid"
    :name="name"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :open="open"
    :default-open="defaultOpen"
    :trigger-class="triggerClass"
    @update:open="emit('update:open', $event)"
    @clear="commit(null)"
  >
    <template #default="{ close }">
      <DateTimePanel
        :current="current"
        :labels="text"
        :locale="locale"
        :min="min"
        :max="max"
        :is-date-disabled="isDateDisabled"
        :first-day-of-week="firstDayOfWeek"
        :dir="dir"
        :default-month="defaultMonth"
        :today="today"
        :minute-step="minuteStep"
        :hour12="hour12"
        @commit="commit"
        @done="close()"
      />
    </template>
  </PickerShell>
</template>
