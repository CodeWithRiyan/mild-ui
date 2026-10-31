<!-- packages/vue/src/components/Calendar/CalendarView.vue -->
<script setup lang="ts">
// The stock month view: header with paging buttons, and an APG grid of day buttons. Shared by
// Calendar and the pickers; it only draws what `useCalendar` hands it.
import { computed, nextTick, ref, watch } from "vue";
import { useId } from "../../composables/useId";
import { calendarVariants } from "../../utils/calendar";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import type { CalendarLabels, UseCalendarResult } from "../../types/calendar";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    api: UseCalendarResult;
    showOutsideDays?: boolean;
    labels?: Partial<CalendarLabels>;
  }>(),
  { showOutsideDays: true, labels: undefined },
);

const titleId = useId("mild-calendar-title");
const grid = ref<HTMLTableElement | null>(null);
const text = computed(() => ({ ...props.api.labels.value, ...props.labels }));
let moveFocus = false;

// After a key press moved the roving tab stop, the focus has to follow it into the new cell.
watch(
  () => props.api.state.value.focused,
  async () => {
    if (!moveFocus) return;
    moveFocus = false;
    await nextTick();
    grid.value?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
  },
);

function onKeyDown(event: KeyboardEvent): void {
  moveFocus = true;
  props.api.handleGridKeyDown(event);
  if (!event.defaultPrevented) moveFocus = false;
}

const flag = (value: boolean): "" | undefined => (value ? "" : undefined);
</script>

<template>
  <div :class="calendarVariants()" v-bind="$attrs">
    <div class="mild-calendar__header">
      <button
        type="button"
        class="mild-calendar__nav"
        :aria-label="text.previousMonth"
        :disabled="!api.canGoPrevious.value"
        @click="api.goPrevious"
      >
        <ChevronLeftIcon />
      </button>
      <div :id="titleId" class="mild-calendar__title" aria-live="polite" aria-atomic="true">
        {{ api.title.value }}
      </div>
      <button
        type="button"
        class="mild-calendar__nav"
        :aria-label="text.nextMonth"
        :disabled="!api.canGoNext.value"
        @click="api.goNext"
      >
        <ChevronRightIcon />
      </button>
    </div>
    <table
      ref="grid"
      role="grid"
      class="mild-calendar__grid"
      :aria-labelledby="titleId"
      @keydown="onKeyDown"
      @mouseleave="api.hoverDay(null)"
    >
      <thead>
        <tr>
          <th
            v-for="weekday in api.weekdays.value"
            :key="weekday.long"
            scope="col"
            :abbr="weekday.long"
          >
            {{ weekday.short }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="week in api.weeks.value" :key="week[0].iso">
          <td
            v-for="cell in week"
            :key="cell.iso"
            role="gridcell"
            :aria-selected="cell.state.selected ? 'true' : undefined"
          >
            <button
              v-if="showOutsideDays || !cell.state.outside"
              type="button"
              class="mild-calendar__day"
              :tabindex="cell.state.focused ? 0 : -1"
              :aria-label="cell.label"
              :aria-disabled="cell.state.disabled ? 'true' : undefined"
              :aria-current="cell.state.today ? 'date' : undefined"
              :data-date="cell.iso"
              :data-selected="flag(cell.state.selected)"
              :data-today="flag(cell.state.today)"
              :data-outside="flag(cell.state.outside)"
              :data-disabled="flag(cell.state.disabled)"
              :data-range-start="flag(cell.state.rangeStart)"
              :data-range-end="flag(cell.state.rangeEnd)"
              :data-in-range="flag(cell.state.inRange)"
              @click="api.selectDay(cell)"
              @mouseenter="api.hoverDay(cell)"
            >
              {{ cell.text }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
