<!-- packages/vue/src/components/DatePicker/DatePicker.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { calendarLabels, formatIsoDay, toCalendarDay } from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import Calendar from "../Calendar/Calendar.vue";
import PickerShell from "./PickerShell.vue";
import type { DatePickerProps } from "../../types/date-picker";

const props = withDefaults(defineProps<DatePickerProps>(), {
  modelValue: undefined,
  defaultValue: null,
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
  /** Fired when the user picks a day, or clears it (`null`). */
  (e: "change", value: Date | null): void;
  /** `v-model:open` */
  (e: "update:open", value: boolean): void;
}>();

/**
 * A button that opens a calendar to pick one day (APG date picker dialog). The popup is anchored
 * below the button and flips when it would leave the viewport; Escape closes it and returns focus.
 * `min`, `max` and `isDateDisabled` disable days, the week starts on Monday for `id-ID`, and the
 * picked day is a local date, so it does not shift with the time zone. With `name`, a hidden input
 * submits it as `YYYY-MM-DD`.
 *
 * The trigger shows the formatted day; there is no free-text entry, because reading a typed date
 * back reliably needs a date library or a fixed format.
 */
const internal = ref<Date | null>(props.defaultValue);
const current = computed(() =>
  props.modelValue === undefined ? internal.value : props.modelValue,
);
const text = computed(() => ({ ...calendarLabels(props.locale), ...props.labels }));
const display = computed(() =>
  current.value ? formatDate(current.value, props.locale, props.formatOptions) : null,
);
const hidden = computed(() => (current.value ? formatIsoDay(toCalendarDay(current.value)) : ""));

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
    :placeholder="placeholder"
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
      <Calendar
        :model-value="current"
        :locale="locale"
        :min="min"
        :max="max"
        :is-date-disabled="isDateDisabled"
        :first-day-of-week="firstDayOfWeek"
        :dir="dir"
        :default-month="defaultMonth"
        :today="today"
        :labels="labels"
        @update:model-value="
          (next: Date) => {
            commit(next);
            close();
          }
        "
      />
    </template>
  </PickerShell>
</template>
