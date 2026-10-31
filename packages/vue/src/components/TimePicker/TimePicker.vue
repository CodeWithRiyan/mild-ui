<!-- packages/vue/src/components/TimePicker/TimePicker.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  clampTime,
  displayHour,
  formatIsoTime,
  jumpSegment,
  parseIsoTime,
  periodLabels,
  periodOf,
  stepSegment,
  timeLabels,
  typeDigit,
  usesHour12,
  type TimeConfig,
  type TimeSegment,
  type TimeValue,
} from "@mild-ui/primitives/time";
import { timePickerVariants } from "../../utils/calendar";
import type { TimePickerProps } from "../../types/time-picker";

const props = withDefaults(defineProps<TimePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
  locale: "en-US",
  hour12: undefined,
  minuteStep: 1,
  min: undefined,
  max: undefined,
  size: "md",
  disabled: false,
  readOnly: false,
  invalid: false,
  name: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string | null): void;
  /** Fired when the user changes the time. */
  (e: "change", value: string | null): void;
}>();

/**
 * A time field made of segments: hour, minute and (on a 12-hour clock) AM/PM. Each segment is a
 * spinbutton: ArrowUp/ArrowDown step it, PageUp/PageDown step ten, Home/End jump to its ends,
 * digits type into it and Left/Right move between segments. Backspace clears the time. The value
 * is `HH:mm` text in the 24-hour clock whatever the display, which is what forms and APIs want.
 * Logic lives in `@mild-ui/primitives/time`.
 */
const EMPTY_SEGMENT = "––";
const HOUR_12_MAX = 12;
const HOUR_24_MAX = 23;
const MINUTE_MAX = 59;
const pad = (number: number): string => String(number).padStart(2, "0");

interface SegmentSpec {
  segment: TimeSegment;
  min: number;
  max: number;
  now: number | undefined;
  text: string;
  valueText: string;
}

const internal = ref<string | null>(props.defaultValue);
const isControlled = computed(() => props.modelValue !== undefined);
const text = computed(() => (isControlled.value ? (props.modelValue ?? null) : internal.value));
const value = computed(() => (text.value ? parseIsoTime(text.value) : null));
const hour12 = computed(() => props.hour12 ?? usesHour12(props.locale));
const labels = computed(() => timeLabels(props.locale));
const config = computed<TimeConfig>(() => ({
  hour12: hour12.value,
  minuteStep: props.minuteStep,
  min: props.min ? parseIsoTime(props.min) : null,
  max: props.max ? parseIsoTime(props.max) : null,
}));

const segments = computed<SegmentSpec[]>(() => {
  const current = value.value;
  const empty = labels.value.empty;
  const twelve = hour12.value;
  const periods = periodLabels(props.locale);
  const hour: SegmentSpec = {
    segment: "hour",
    min: twelve ? 1 : 0,
    max: twelve ? HOUR_12_MAX : HOUR_24_MAX,
    now: current ? displayHour(current, twelve) : undefined,
    text: current ? pad(displayHour(current, twelve)) : EMPTY_SEGMENT,
    valueText: current ? String(displayHour(current, twelve)) : empty,
  };
  const minute: SegmentSpec = {
    segment: "minute",
    min: 0,
    max: MINUTE_MAX,
    now: current?.minute,
    text: current ? pad(current.minute) : EMPTY_SEGMENT,
    valueText: current ? pad(current.minute) : empty,
  };
  if (!twelve) return [hour, minute];
  const period = current ? periodOf(current) : null;
  return [
    hour,
    minute,
    {
      segment: "period",
      min: 0,
      max: 1,
      now: period ? (period === "am" ? 0 : 1) : undefined,
      text: period ? periods[period] : EMPTY_SEGMENT,
      valueText: period ? periods[period] : empty,
    },
  ];
});

const elements = new Map<TimeSegment, HTMLElement>();
let buffer = "";

function bindSegment(segment: TimeSegment, element: unknown): void {
  if (element instanceof HTMLElement) elements.set(segment, element);
  else elements.delete(segment);
}

function commit(next: TimeValue | null): void {
  const nextText = next ? formatIsoTime(clampTime(next, config.value.min, config.value.max)) : null;
  if (!isControlled.value) internal.value = nextText;
  emit("update:modelValue", nextText);
  emit("change", nextText);
}

function focusSibling(segment: TimeSegment, offset: number): void {
  const order = segments.value.map((spec) => spec.segment);
  const target = order[order.indexOf(segment) + offset];
  if (target) elements.get(target)?.focus();
}

function onKeyDown(segment: TimeSegment, event: KeyboardEvent): void {
  if (props.disabled || props.readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;
  const direction = key === "ArrowUp" || key === "PageUp" ? 1 : -1;
  if (key === "ArrowLeft" || key === "ArrowRight") {
    buffer = "";
    focusSibling(segment, key === "ArrowRight" ? 1 : -1);
  } else if (key === "ArrowUp" || key === "ArrowDown" || key === "PageUp" || key === "PageDown") {
    buffer = "";
    commit(stepSegment(value.value, segment, direction, config.value, key.startsWith("Page")));
  } else if (key === "Home" || key === "End") {
    commit(jumpSegment(value.value, segment, key === "Home" ? "start" : "end", config.value));
  } else if (key === "Backspace" || key === "Delete") {
    buffer = "";
    commit(null);
  } else if (key.length === 1 && key !== " ") {
    const typed = typeDigit(value.value, buffer, segment, key, config.value);
    buffer = typed.buffer;
    if (typed.value !== value.value) commit(typed.value);
    if (typed.done) focusSibling(segment, 1);
  } else {
    return;
  }
  event.preventDefault();
}

const groupLabel = computed(
  () => props.ariaLabel ?? (props.ariaLabelledby ? undefined : labels.value.time),
);
</script>

<template>
  <div
    role="group"
    :class="timePickerVariants({ size, invalid, disabled })"
    :aria-label="groupLabel"
    :aria-labelledby="ariaLabelledby"
    :data-invalid="invalid ? '' : undefined"
    :aria-disabled="disabled || undefined"
  >
    <template v-for="(spec, index) in segments" :key="spec.segment">
      <span v-if="index === 1" aria-hidden="true">:</span>
      <span
        :ref="(element) => bindSegment(spec.segment, element)"
        role="spinbutton"
        class="mild-time-picker__segment"
        :tabindex="disabled ? -1 : 0"
        :aria-label="labels[spec.segment]"
        :aria-valuemin="spec.min"
        :aria-valuemax="spec.max"
        :aria-valuenow="spec.now"
        :aria-valuetext="spec.valueText"
        :aria-invalid="invalid || undefined"
        :aria-readonly="readOnly || undefined"
        :aria-disabled="disabled || undefined"
        :data-segment="spec.segment"
        :data-empty="spec.now === undefined ? '' : undefined"
        @keydown="onKeyDown(spec.segment, $event)"
        @blur="buffer = ''"
      >
        {{ spec.text }}
      </span>
    </template>
    <input v-if="name" type="hidden" :name="name" :value="text ?? ''" />
  </div>
</template>
