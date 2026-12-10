<!-- packages/vue/src/components/Calendar/CalendarView.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  addMonths,
  clampDate,
  compareDates,
  createCalendar,
  endOfMonth,
  formatPlainDate,
  isDateUnavailable,
  isSameDay,
  monthGrid,
  monthLabel,
  runtimeTimeZone,
  startOfMonth,
  toISODate,
  todayIn,
  weekdayNames,
  type CalendarInstance,
  type DateConstraints,
  type PlainDate,
} from "@mild-ui/primitives/calendar";
import { useMachine } from "../../composables/useMachine";
import { useId } from "../../composables/useId";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import type { CalendarUi } from "../../types/date-time";
import { parseMonth } from "./shared";

// Internal: the month view shared by Calendar, DatePicker and DateRangePicker (a header with the
// month and its buttons, then the date grid). Behaviour of the grid (roving tab stop, the arrow /
// Page / Home / End keys, Enter, Space and clicks picking a day) comes from
// `@mild-ui/primitives/calendar`; this component renders the month and keeps the focused day.
const props = withDefaults(
  defineProps<{
    /** The day the grid opens on (its tab stop) until the user moves; a new anchor starts over. */
    anchor: PlainDate | null;
    /** The selected day, or the picked range. */
    selection: { start: PlainDate | null; end: PlainDate | null };
    /** Marks the selection as a range: its ends data-range-start / -end, between data-in-range. */
    range?: boolean;
    constraints: DateConstraints;
    locale?: string;
    timeZone?: string;
    defaultMonth?: string;
    ui?: CalendarUi;
  }>(),
  { range: false, locale: undefined, timeZone: undefined, defaultMonth: undefined, ui: undefined },
);

const emit = defineEmits<{
  (e: "select", date: PlainDate): void;
  /** The month shown changed ("2025-02"). */
  (e: "monthChange", month: string): void;
}>();

const titleId = `${useId()}-title`;
const grid = ref<HTMLTableElement | null>(null);
// The server (and the hydrating render) cannot know the reader's zone: UTC until mounted.
const hydrated = ref(false);
onMounted(() => {
  hydrated.value = true;
});
const today = computed(() =>
  todayIn(props.timeZone ?? (hydrated.value ? runtimeTimeZone() : "UTC")),
);

// The day the user moved to, tied to the anchor it was moved from: a new anchor (a new value, a
// reopened picker) starts over from it.
const anchorKey = computed(() => (props.anchor ? toISODate(props.anchor) : ""));
const moved = ref<{ anchor: string; date: PlainDate } | null>(null);
const focused = computed(() =>
  clampDate(
    (moved.value?.anchor === anchorKey.value ? moved.value.date : null) ??
      props.anchor ??
      parseMonth(props.defaultMonth) ??
      today.value,
    props.constraints,
  ),
);
const monthKey = (date: PlainDate) => toISODate(date).slice(0, 7);

function moveTo(date: PlainDate): void {
  const before = focused.value;
  moved.value = { anchor: anchorKey.value, date };
  if (monthKey(date) !== monthKey(before)) emit("monthChange", monthKey(date));
}

function sync(instance: CalendarInstance): void {
  instance.setConstraints(props.constraints);
  instance.setFocusedDate(focused.value);
  instance.update();
}

useMachine(
  grid,
  (element, options) => createCalendar({ element, ...options }),
  () => ({
    focusedDate: focused.value,
    ...props.constraints,
    onFocusChange: moveTo,
    onSelect: (date: PlainDate) => emit("select", date),
  }),
  sync,
);

const previous = computed(() => addMonths(focused.value, -1));
const next = computed(() => addMonths(focused.value, 1));
const noPrevious = computed(
  () =>
    !!props.constraints.min && compareDates(endOfMonth(previous.value), props.constraints.min) < 0,
);
const noNext = computed(
  () =>
    !!props.constraints.max && compareDates(startOfMonth(next.value), props.constraints.max) > 0,
);
const weekdays = computed(() => {
  const long = weekdayNames(props.locale, "long");
  return weekdayNames(props.locale, "short").map((short, index) => ({ short, long: long[index] }));
});

interface Cell {
  iso: string;
  date: PlainDate | null;
}

const weeks = computed(() =>
  monthGrid(focused.value.year, focused.value.month).map((week) => ({
    key: toISODate(week[0]),
    cells: week.map<Cell>((date) => ({
      iso: toISODate(date),
      date: date.month === focused.value.month ? date : null,
    })),
  })),
);

function cellAttributes(date: PlainDate): Record<string, string | number | undefined> {
  const { start, end } = props.selection;
  const last = end ?? start;
  const inRange =
    !!start && !!last && compareDates(date, start) >= 0 && compareDates(date, last) <= 0;
  return {
    tabindex: isSameDay(date, focused.value) ? 0 : -1,
    "aria-label": formatPlainDate(date, props.locale, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
    "aria-selected": inRange ? "true" : undefined,
    "aria-disabled": isDateUnavailable(date, props.constraints) ? "true" : undefined,
    "aria-current": hydrated.value && isSameDay(date, today.value) ? "date" : undefined,
    "data-range-start": props.range && isSameDay(date, start) ? "" : undefined,
    "data-range-end": props.range && end && isSameDay(date, end) ? "" : undefined,
    "data-in-range":
      props.range && inRange && !isSameDay(date, start) && !isSameDay(date, end) ? "" : undefined,
  };
}

const dayNumber = (date: PlainDate) => formatPlainDate(date, props.locale, { day: "numeric" });
</script>

<template>
  <div class="mild-calendar">
    <div :class="['mild-calendar__header', ui?.header]">
      <button
        type="button"
        aria-label="Previous month"
        :aria-disabled="noPrevious ? 'true' : undefined"
        :class="['mild-calendar__nav', ui?.nav]"
        @click="!noPrevious && moveTo(clampDate(previous, constraints))"
      >
        <ChevronLeftIcon />
      </button>
      <div :id="titleId" aria-live="polite" :class="['mild-calendar__title', ui?.title]">
        {{ monthLabel(focused.year, focused.month, locale) }}
      </div>
      <button
        type="button"
        aria-label="Next month"
        :aria-disabled="noNext ? 'true' : undefined"
        :class="['mild-calendar__nav', ui?.nav]"
        @click="!noNext && moveTo(clampDate(next, constraints))"
      >
        <ChevronRightIcon />
      </button>
    </div>
    <table
      ref="grid"
      role="grid"
      :aria-labelledby="titleId"
      :class="['mild-calendar__grid', ui?.grid]"
    >
      <thead>
        <tr>
          <th
            v-for="weekday in weekdays"
            :key="weekday.long"
            scope="col"
            :aria-label="weekday.long"
            :class="['mild-calendar__weekday', ui?.weekday]"
          >
            {{ weekday.short }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="week in weeks" :key="week.key">
          <template v-for="cell in week.cells" :key="cell.iso">
            <!-- Explicit role: some tools map a <td> to "cell" even inside a grid. -->
            <td
              v-if="cell.date"
              role="gridcell"
              :data-date="cell.iso"
              v-bind="cellAttributes(cell.date)"
              :class="['mild-calendar__cell', ui?.cell]"
            >
              {{ dayNumber(cell.date) }}
            </td>
            <td v-else role="gridcell" :class="['mild-calendar__cell', ui?.cell]" />
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
