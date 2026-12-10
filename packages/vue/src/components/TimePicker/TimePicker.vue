<!-- packages/vue/src/components/TimePicker/TimePicker.vue -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  createTimeField,
  formatTime,
  isTimeInRange,
  pad2,
  parseTime,
  settleTime,
  timeRanges,
  type TimeFieldInstance,
  type TimeOfDay,
  type TimeSegments,
} from "@mild-ui/primitives/time-field";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import Popover from "../Popover/Popover.vue";
import PopoverTrigger from "../Popover/PopoverTrigger.vue";
import PopoverContent from "../Popover/PopoverContent.vue";
import { ClockIcon } from "../icons";
import TimeColumn from "./TimeColumn.vue";
import type { TimePickerProps } from "../../types/date-time";

// A time of day, 24-hour (`v-model`, "HH:mm" once both are set, else `null`): a group named by
// `label` ("Time") of an hour and a minute spinbutton, and a button that opens the list of hours
// and minutes. By default the time runs from 00:00 to 12:00 (`min`, `max`): the hours go to 12,
// and at 12 the minutes are 00 only (the minute is set to 00 and locked, so 12:59 cannot be
// picked). ArrowUp / ArrowDown change the focused segment (the minute by `minuteStep`),
// ArrowLeft / ArrowRight move between them, typing "9" or "1" "1" sets the hour and moves on,
// Backspace empties it. In the list, picking an hour moves to the minutes, picking a minute
// closes it. Behaviour from `@mild-ui/primitives/time-field` and `@mild-ui/primitives/listbox`.
const props = withDefaults(defineProps<TimePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
  label: "Time",
  min: "00:00",
  max: "12:00",
  minuteStep: 1,
  open: undefined,
  defaultOpen: false,
  buttonLabel: "Choose time",
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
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
const earliest = computed<TimeOfDay>(() => parseTime(props.min) ?? { hour: 0, minute: 0 });
const latest = computed<TimeOfDay>(() => parseTime(props.max) ?? { hour: 23, minute: 59 });

const toSegments = (value: string | null): TimeSegments =>
  parseTime(value) ?? { hour: null, minute: null };
const toValue = ({ hour, minute }: TimeSegments): string | null =>
  hour === null || minute === null ? null : formatTime({ hour, minute });

// The segments may be half set (an hour, no minute yet): kept here, the value follows. A new
// value from outside resets them.
const segments = ref<TimeSegments>(toSegments(state.value.value));
watch(
  () => state.value.value,
  (value) => {
    if (value !== toValue(segments.value)) segments.value = toSegments(value);
  },
);
const group = ref<HTMLDivElement | null>(null);
const minutesList = ref<InstanceType<typeof TimeColumn> | null>(null);
const hoursList = ref<InstanceType<typeof TimeColumn> | null>(null);

function change(next: TimeSegments): void {
  segments.value = next;
  const value = toValue(next);
  if (value !== state.value.value) state.set(value);
}

function sync(instance: TimeFieldInstance): void {
  instance.setOptions({
    minuteStep: props.minuteStep,
    disabled: props.disabled,
    readOnly: props.readOnly,
    min: earliest.value,
    max: latest.value,
  });
  instance.setValue(segments.value);
}

useMachine(
  group,
  (element, options) => createTimeField({ element, ...options }),
  () => ({
    value: segments.value,
    minuteStep: props.minuteStep,
    disabled: props.disabled,
    readOnly: props.readOnly,
    min: earliest.value,
    max: latest.value,
    onChange: change,
  }),
  sync,
);

const ranges = computed(() => timeRanges(segments.value.hour, earliest.value, latest.value));
const minuteLocked = computed(
  () => segments.value.hour !== null && ranges.value.minute.min === ranges.value.minute.max,
);
// A value from outside the range (a parent's, a default) is shown, and marked invalid.
const isInvalid = computed(() => {
  const value = toValue(segments.value);
  return (
    props.invalid ||
    (value !== null && !isTimeInRange(parseTime(value)!, earliest.value, latest.value))
  );
});
const hourValues = computed(() =>
  Array.from(
    { length: ranges.value.hour.max - ranges.value.hour.min + 1 },
    (_, index) => ranges.value.hour.min + index,
  ),
);
const minuteValues = Array.from({ length: 60 }, (_, index) => index);
const minuteDisabled = (minute: number) =>
  minute < ranges.value.minute.min || minute > ranges.value.minute.max;

function pickHour(hour: number): void {
  change(settleTime({ ...segments.value, hour }, earliest.value, latest.value));
  minutesList.value?.focus();
}

function pickMinute(minute: number): void {
  change(settleTime({ ...segments.value, minute }, earliest.value, latest.value));
  openState.set(false);
}

const hoursElement = () => hoursList.value?.element ?? null;

const parts = [
  { part: "hour", label: "Hour" },
  { part: "minute", label: "Minute" },
] as const;
</script>

<template>
  <div
    ref="group"
    role="group"
    :aria-label="label"
    :class="['mild-time-picker', `mild-time-picker--${size}`]"
    :data-invalid="isInvalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <template v-for="({ part, label: segmentLabel }, index) in parts" :key="part">
      <span
        v-if="index > 0"
        :class="['mild-time-picker__separator', ui?.separator]"
        aria-hidden="true"
        >:</span
      >
      <!-- The primitive keeps these up to date; rendered too for the server markup. -->
      <span
        :data-segment="part"
        role="spinbutton"
        :tabindex="disabled ? -1 : 0"
        :aria-label="segmentLabel"
        :aria-valuemin="ranges[part].min"
        :aria-valuemax="ranges[part].max"
        :aria-valuenow="segments[part] ?? undefined"
        :aria-valuetext="segments[part] === null ? 'Empty' : pad2(segments[part])"
        :aria-disabled="disabled ? 'true' : undefined"
        :aria-readonly="readOnly || (part === 'minute' && minuteLocked) ? 'true' : undefined"
        :aria-invalid="isInvalid ? 'true' : undefined"
        :data-placeholder="segments[part] === null ? '' : undefined"
        :class="['mild-time-picker__segment', ui?.segment]"
        >{{ pad2(segments[part]) }}</span
      >
    </template>
    <Popover
      :open="openState.value.value"
      placement="bottom-end"
      trap-focus
      @update:open="openState.set"
    >
      <PopoverTrigger>
        <button
          type="button"
          :aria-label="buttonLabel"
          :disabled="disabled || readOnly"
          :class="['mild-time-picker__trigger', ui?.trigger]"
        >
          <ClockIcon />
        </button>
      </PopoverTrigger>
      <PopoverContent
        :class="['mild-time-picker__popover', ui?.popover]"
        :initial-focus="hoursElement"
      >
        <TimeColumn
          ref="hoursList"
          label="Hours"
          :values="hourValues"
          :selected="segments.hour"
          :is-disabled="() => false"
          @pick="pickHour"
          @escape="openState.set(false)"
        />
        <TimeColumn
          ref="minutesList"
          label="Minutes"
          :values="minuteValues"
          :selected="segments.minute"
          :is-disabled="minuteDisabled"
          @pick="pickMinute"
          @escape="openState.set(false)"
        />
      </PopoverContent>
    </Popover>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value ?? ''" />
  </div>
</template>
