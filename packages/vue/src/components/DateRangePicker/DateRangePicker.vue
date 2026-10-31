<!-- packages/vue/src/components/DateRangePicker/DateRangePicker.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { calendarLabels, formatIsoDay, toCalendarDay } from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import PickerShell from "../DatePicker/PickerShell.vue";
import RangeCalendar from "./RangeCalendar.vue";
import type { DateRange } from "../../types/calendar";
import type { DateRangePickerProps } from "../../types/date-picker";

const EMPTY_RANGE: DateRange = { start: null, end: null };
const RANGE_SEPARATOR = " – ";

const props = withDefaults(defineProps<DateRangePickerProps>(), {
  modelValue: undefined,
  defaultValue: () => ({ start: null, end: null }),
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
  (e: "update:modelValue", value: DateRange): void;
  /** Fired when the range is complete, or cleared (both ends `null`). */
  (e: "change", value: DateRange): void;
  /** `v-model:open` */
  (e: "update:open", value: boolean): void;
}>();

/**
 * A button that opens a calendar to pick a range of days: the first click sets the start, the
 * second the end (an earlier second click swaps them), and the days in between are painted while
 * you hover. The popup closes when the range is complete. Everything else behaves like
 * `DatePicker`. Submitted through `name` as an ISO interval, `2024-03-09/2024-03-15`.
 *
 * The props may still change in a minor release.
 *
 * @beta
 */
const internal = ref<DateRange>(props.defaultValue);
const current = computed(() => props.modelValue ?? internal.value);
const text = computed(() => ({ ...calendarLabels(props.locale), ...props.labels }));
const display = computed(() => {
  const { start, end } = current.value;
  if (!start || !end) return null;
  return [start, end]
    .map((date) => formatDate(date, props.locale, props.formatOptions))
    .join(RANGE_SEPARATOR);
});
const hidden = computed(() => {
  const { start, end } = current.value;
  return start && end
    ? `${formatIsoDay(toCalendarDay(start))}/${formatIsoDay(toCalendarDay(end))}`
    : "";
});

function commit(next: DateRange): void {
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
    :placeholder="placeholder ?? text.rangePlaceholder"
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
    @clear="commit(EMPTY_RANGE)"
  >
    <template #default="{ close }">
      <RangeCalendar
        :initial="current"
        :locale="locale"
        :labels="labels"
        :min="min"
        :max="max"
        :is-date-disabled="isDateDisabled"
        :first-day-of-week="firstDayOfWeek"
        :dir="dir"
        :default-month="defaultMonth"
        :today="today"
        @complete="
          (range: DateRange) => {
            commit(range);
            close();
          }
        "
      />
    </template>
  </PickerShell>
</template>
