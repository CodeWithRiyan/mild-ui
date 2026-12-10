<!-- packages/vue/src/components/DateTimePicker/DateTimePicker.vue -->
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import {
  parseISODate,
  runtimeTimeZone,
  timeZoneOffsetLabel,
  toISODate,
  toInstant,
  zonedDateTime,
} from "@mild-ui/primitives/calendar";
import { formatTime, parseTime } from "@mild-ui/primitives/time-field";
import { useControllable } from "../../composables/useControllable";
import { useId } from "../../composables/useId";
import DatePicker from "../DatePicker/DatePicker.vue";
import TimePicker from "../TimePicker/TimePicker.vue";
import type { DateTimePickerProps } from "../../types/date-time";

// A date and a time in a time zone (`v-model`, a `Date`): a group named by `label` ("Date and
// time") of a date field with its calendar, an hour and a minute, and the zone ("Asia/Jakarta
// (GMT+7)"). The value is the picked date and time on `timeZone`'s clock, so the same value
// shows 09:30 in Jakarta and 21:30 the day before in New York. While the time is empty it is the
// start of the day; with no date it is `null`. The conversions (daylight-saving gaps and
// overlaps included) come from `@mild-ui/primitives/calendar`. The time runs from `minTime` to
// `maxTime` (default 00:00 to 12:00, like the TimePicker). Attributes go to the group.
const props = withDefaults(defineProps<DateTimePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
  timeZone: undefined,
  locale: undefined,
  min: undefined,
  max: undefined,
  isDateDisabled: undefined,
  label: "Date and time",
  dateLabel: "Date",
  timeLabel: "Time",
  minTime: undefined,
  maxTime: undefined,
  minuteStep: 1,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: Date | null): void;
}>();

const state = useControllable<Date | null>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
// The server (and the hydrating render) cannot know the reader's zone: UTC until mounted.
const hydrated = ref(false);
onMounted(() => {
  hydrated.value = true;
});
const zone = computed(() => props.timeZone ?? (hydrated.value ? runtimeTimeZone() : "UTC"));
const instant = computed(() => {
  const value = state.value.value;
  return value && !Number.isNaN(value.getTime()) ? value.getTime() : null;
});
const zoneId = `${useId()}-zone`;

interface Parts {
  date: string | null;
  time: string | null;
}

function toParts(value: number | null, timeZone: string): Parts {
  if (value === null) return { date: null, time: null };
  const zoned = zonedDateTime(value, timeZone);
  return { date: toISODate(zoned.date), time: formatTime(zoned.time) };
}

// The parts may say more than the value (a date with the time still empty): kept here, with the
// instant they were made for. A new value or zone from outside remakes them.
const parts = ref<Parts>(toParts(instant.value, zone.value));
let madeFor: number | null = instant.value;
watch([instant, zone], ([value, timeZone], [, previousZone]) => {
  if (value !== madeFor || timeZone !== previousZone) parts.value = toParts(value, timeZone);
  madeFor = value;
});

function change(next: Parts): void {
  const day = parseISODate(next.date);
  const value = day
    ? toInstant(day, parseTime(next.time) ?? { hour: 0, minute: 0 }, zone.value)
    : null;
  // A time that does not exist there (a daylight-saving gap) shows as the one it became.
  parts.value = value !== null && next.time !== null ? toParts(value, zone.value) : next;
  madeFor = value;
  if (value === instant.value) return;
  state.set(value === null ? null : new Date(value));
  // A parent that ignores `update:modelValue` keeps its value: show it again.
  void nextTick(() => {
    if (instant.value === madeFor) return;
    parts.value = toParts(instant.value, zone.value);
    madeFor = instant.value;
  });
}

const zoneText = computed(
  () => `${zone.value} (${timeZoneOffsetLabel(zone.value, instant.value ?? Date.now())})`,
);
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    :aria-describedby="zoneId"
    :class="['mild-date-time-picker', `mild-date-time-picker--${size}`]"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <DatePicker
      :aria-label="dateLabel"
      :model-value="parts.date"
      :min="min"
      :max="max"
      :is-date-disabled="isDateDisabled"
      :locale="locale"
      :time-zone="zone"
      :disabled="disabled"
      :read-only="readOnly"
      :invalid="invalid"
      :size="size"
      :ui="{ root: ['mild-date-time-picker__date', ui?.date].filter(Boolean).join(' ') }"
      @update:model-value="change({ ...parts, date: $event })"
    />
    <TimePicker
      :label="timeLabel"
      :min="minTime"
      :max="maxTime"
      :model-value="parts.time"
      :minute-step="minuteStep"
      :disabled="disabled"
      :read-only="readOnly"
      :invalid="invalid"
      :size="size"
      :class="['mild-date-time-picker__time', ui?.time]"
      @update:model-value="change({ ...parts, time: $event })"
    />
    <span :id="zoneId" :class="['mild-date-time-picker__zone', ui?.zone]">{{ zoneText }}</span>
    <input
      v-if="name !== undefined"
      type="hidden"
      :name="name"
      :value="instant === null ? '' : new Date(instant).toISOString()"
    />
  </div>
</template>
