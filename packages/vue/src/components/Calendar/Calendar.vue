<!-- packages/vue/src/components/Calendar/Calendar.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { parseISODate, toISODate, type PlainDate } from "@mild-ui/primitives/calendar";
import { useControllable } from "../../composables/useControllable";
import type { CalendarProps } from "../../types/date-time";
import CalendarView from "./CalendarView.vue";
import { toConstraints } from "./shared";

// A month of days to pick one from (`v-model`, an ISO date): a grid (`role="grid"`) named by the
// month, weeks starting on Monday, and buttons to the months before and after. One day is the
// tab stop; arrows move by a day or a week, PageUp / PageDown by a month (Shift: a year), Home /
// End to the week's ends, Enter or Space (or a click) picks. The value is the same day in every
// time zone; `timeZone` only decides which day is today. Behaviour from
// `@mild-ui/primitives/calendar`, bound in CalendarView (shared with the pickers).
const props = withDefaults(defineProps<CalendarProps>(), {
  modelValue: undefined,
  defaultValue: null,
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  locale: undefined,
  timeZone: undefined,
  defaultMonth: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string): void;
  /** The month shown changed ("2025-02"). */
  (e: "monthChange", month: string): void;
}>();

const state = useControllable<string | null>(
  () => props.modelValue,
  props.defaultValue,
  (next) => next !== null && emit("update:modelValue", next),
);
const date = computed(() => parseISODate(state.value.value));
const constraints = computed(() => toConstraints(props.min, props.max, props.isDateDisabled));
const pick = (picked: PlainDate) => state.set(toISODate(picked));
</script>

<template>
  <CalendarView
    :anchor="date"
    :selection="{ start: date, end: date }"
    :constraints="constraints"
    :locale="locale"
    :time-zone="timeZone"
    :default-month="defaultMonth"
    :ui="ui"
    @select="pick"
    @month-change="emit('monthChange', $event)"
  />
</template>
