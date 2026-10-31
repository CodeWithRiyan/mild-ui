<!-- packages/vue/src/components/Calendar/Calendar.vue -->
<script setup lang="ts">
import { useCalendar } from "../../composables/useCalendar";
import type { CalendarProps } from "../../types/calendar";
import CalendarView from "./CalendarView.vue";

const props = withDefaults(defineProps<CalendarProps>(), {
  modelValue: undefined,
  defaultValue: null,
  locale: "en-US",
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  firstDayOfWeek: undefined,
  dir: undefined,
  defaultMonth: undefined,
  today: undefined,
  showOutsideDays: true,
  labels: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: Date): void;
  /** Fired when the user picks a day. */
  (e: "change", value: Date): void;
}>();

/**
 * A month calendar for picking one day. A grid of day buttons (APG date picker grid): one tab
 * stop, Arrow keys move by day and week, PageUp/PageDown by month (Shift: year), Home/End to the
 * ends of the week, Enter/Space picks. `min`, `max` and `isDateDisabled` grey out days that
 * cannot be picked; the first column follows `locale` (Monday for `id-ID`).
 *
 * Days are compared as plain calendar days, so a date never shifts with the time zone. The state
 * comes from `useCalendar`; use the composable to build a different month view.
 */
const api = useCalendar(() => ({
  mode: "single",
  locale: props.locale,
  min: props.min,
  max: props.max,
  isDateDisabled: props.isDateDisabled,
  firstDayOfWeek: props.firstDayOfWeek,
  dir: props.dir,
  defaultMonth: props.defaultMonth,
  today: props.today,
  selection: props.modelValue === undefined ? undefined : { start: props.modelValue, end: null },
  defaultSelection: { start: props.defaultValue, end: null },
  onSelectionChange: (selection) => {
    if (!selection.start) return;
    emit("update:modelValue", selection.start);
    emit("change", selection.start);
  },
}));
</script>

<template>
  <CalendarView :api="api" :show-outside-days="showOutsideDays" :labels="labels" :dir="dir" />
</template>
