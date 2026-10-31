<!-- packages/vue/src/components/DateRangePicker/RangeCalendar.vue -->
<script setup lang="ts">
// Lives inside the popup so each opening starts from the committed range and a half-picked
// range is dropped when the popup closes.
import { useCalendar } from "../../composables/useCalendar";
import CalendarView from "../Calendar/CalendarView.vue";
import type { CalendarLabels, DateRange, FirstDayOfWeek } from "../../types/calendar";

const props = defineProps<{
  initial: DateRange;
  locale: string;
  labels?: Partial<CalendarLabels>;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  firstDayOfWeek?: FirstDayOfWeek;
  dir?: "ltr" | "rtl";
  defaultMonth?: Date;
  today?: Date;
}>();

const emit = defineEmits<{ (e: "complete", range: DateRange): void }>();

const api = useCalendar(() => ({
  mode: "range",
  locale: props.locale,
  min: props.min,
  max: props.max,
  isDateDisabled: props.isDateDisabled,
  firstDayOfWeek: props.firstDayOfWeek,
  dir: props.dir,
  defaultMonth: props.defaultMonth,
  today: props.today,
  defaultSelection: props.initial,
  onSelectionChange: (range) => {
    if (range.start && range.end) emit("complete", range);
  },
}));
</script>

<template>
  <CalendarView :api="api" :labels="labels" :dir="dir" />
</template>
