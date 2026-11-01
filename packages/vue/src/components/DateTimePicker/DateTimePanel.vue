<!-- packages/vue/src/components/DateTimePicker/DateTimePanel.vue -->
<script setup lang="ts">
// Keeps the day and the time apart while the popup is open, so a time can be set before a day is
// chosen. A value is only reported once there is a day.
import { ref } from "vue";
import type { CalendarLabels } from "@mild-ui/primitives/calendar";
import { formatIsoTime, parseIsoTime, toTimeValue } from "@mild-ui/primitives/time";
import Calendar from "../Calendar/Calendar.vue";
import TimePicker from "../TimePicker/TimePicker.vue";
import type { FirstDayOfWeek } from "../../types/calendar";

const MIDNIGHT = "00:00";

const props = defineProps<{
  current: Date | null;
  labels: CalendarLabels;
  locale: string;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  firstDayOfWeek?: FirstDayOfWeek;
  dir?: "ltr" | "rtl";
  defaultMonth?: Date;
  today?: Date;
  minuteStep?: number;
  hour12?: boolean;
}>();

const emit = defineEmits<{
  (e: "commit", value: Date): void;
  (e: "done"): void;
}>();

const day = ref<Date | null>(props.current);
const time = ref<string | null>(props.current ? formatIsoTime(toTimeValue(props.current)) : null);

function combine(base: Date, text: string): Date {
  const parsed = parseIsoTime(text) ?? { hour: 0, minute: 0 };
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), parsed.hour, parsed.minute);
}

function update(nextDay: Date | null, nextTime: string | null): void {
  const resolved = nextTime ?? (nextDay ? MIDNIGHT : null);
  day.value = nextDay;
  time.value = resolved;
  if (nextDay && resolved) emit("commit", combine(nextDay, resolved));
}
</script>

<template>
  <Calendar
    :model-value="day"
    :locale="locale"
    :labels="labels"
    :min="min"
    :max="max"
    :is-date-disabled="isDateDisabled"
    :first-day-of-week="firstDayOfWeek"
    :dir="dir"
    :default-month="defaultMonth"
    :today="today"
    @update:model-value="(next: Date) => update(next, time)"
  />
  <div class="mild-date-picker__time">
    <TimePicker
      :locale="locale"
      :hour12="hour12"
      :minute-step="minuteStep"
      :model-value="time"
      @update:model-value="(next: string | null) => update(day, next)"
    />
    <button type="button" class="mild-date-picker__done" @click="emit('done')">
      {{ labels.done }}
    </button>
  </div>
</template>
