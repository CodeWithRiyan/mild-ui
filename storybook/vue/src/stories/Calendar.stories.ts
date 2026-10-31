import type { Meta, StoryObj } from "@storybook/vue3";
import { Calendar, useCalendar } from "@mild-ui/vue";
import { ref } from "vue";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

const meta: Meta<typeof Calendar> = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A month calendar for picking one day. Days are plain calendar days, so a date never shifts with the time zone. Grid keys follow the [WAI-ARIA APG date picker](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): Arrow, PageUp/PageDown (month, Shift: year), Home/End (week), Enter/Space. The first column follows `locale` (Monday for `id-ID`). The state comes from `useCalendar`; see the Custom view story for a month built on the composable alone. Keyboard tests: `packages/vue/src/components/Calendar/Calendar.keyboard.test.ts`.",
      },
    },
  },
  argTypes: {
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    dir: { control: "radio", options: ["ltr", "rtl"] },
    showOutsideDays: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { defaultMonth: MARCH_9, today: TODAY } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj<typeof Calendar>;

const render: Story["render"] = (args) => ({
  components: { Calendar },
  setup: () => ({ args }),
  template: '<Calendar v-bind="args" />',
});

export const Default: Story = { render };

export const WithSelection: Story = { args: { defaultValue: MARCH_9 }, render };

export const Indonesian: Story = { args: { locale: "id-ID", defaultValue: MARCH_9 }, render };

export const MinAndMax: Story = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 20), defaultValue: MARCH_9 },
  render,
};

export const WeekdaysDisabled: Story = {
  args: { isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6 },
  render,
};

export const RightToLeft: Story = { args: { dir: "rtl" }, render };

export const Controlled: Story = {
  render: () => ({
    components: { Calendar },
    setup() {
      const value = ref<Date | null>(MARCH_9);
      return { value, month: MARCH_9, today: TODAY };
    },
    template: `
      <div class="flex flex-col gap-2">
        <Calendar v-model="value" :default-month="month" :today="today" />
        <output class="text-sm">{{ value ? value.toDateString() : "Nothing picked" }}</output>
      </div>
    `,
  }),
};

/** A different month view written on `useCalendar` alone: no Calendar component involved. */
export const CustomView: Story = {
  render: () => ({
    setup() {
      const api = useCalendar(() => ({ defaultMonth: MARCH_9, today: TODAY, locale: "en-US" }));
      return { api };
    },
    template: `
      <div class="flex flex-col gap-2" style="width: 16rem">
        <div class="flex items-center justify-between">
          <button type="button" :disabled="!api.canGoPrevious.value" @click="api.goPrevious">
            {{ api.labels.value.previousMonth }}
          </button>
          <strong aria-live="polite">{{ api.title.value }}</strong>
          <button type="button" :disabled="!api.canGoNext.value" @click="api.goNext">
            {{ api.labels.value.nextMonth }}
          </button>
        </div>
        <ul class="grid grid-cols-7 gap-1">
          <li v-for="cell in api.weeks.value.flat()" :key="cell.iso">
            <button
              type="button"
              :aria-label="cell.label"
              :aria-pressed="cell.state.selected"
              :tabindex="cell.state.focused ? 0 : -1"
              :disabled="cell.state.disabled"
              :style="{ opacity: cell.state.outside ? 0.4 : 1 }"
              @click="api.selectDay(cell)"
              @keydown="api.handleGridKeyDown"
            >
              {{ cell.text }}
            </button>
          </li>
        </ul>
      </div>
    `,
  }),
};

/** Nothing is picked and no day is highlighted but today. */
export const Empty: Story = { args: { defaultValue: null }, render };

/** Availability is on its way: every day is disabled and the calendar is marked busy. */
export const Loading: Story = {
  args: { isDateDisabled: () => true },
  render: (args) => ({
    components: { Calendar },
    setup: () => ({ args }),
    template: '<Calendar v-bind="args" aria-busy="true" />',
  }),
};

/** The picked day is not allowed: the calendar is described by an error message. */
export const Error: Story = {
  render: () => ({
    components: { Calendar },
    setup: () => ({
      month: MARCH_9,
      today: TODAY,
      isBooked: (date: Date) => date.getDate() === 9,
    }),
    template: `
      <div class="flex flex-col gap-2">
        <Calendar
          :default-month="month"
          :today="today"
          :default-value="month"
          :is-date-disabled="isBooked"
          aria-describedby="calendar-error"
        />
        <p id="calendar-error" class="text-sm" role="alert">
          March 9 is fully booked. Choose another day.
        </p>
      </div>
    `,
  }),
};
