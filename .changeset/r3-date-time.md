---
"@mild-ui/primitives": minor
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
---

Adds date and time inputs to React and Vue: `Calendar`, `DatePicker`, `DateRangePicker` (beta), `TimePicker` and `DateTimePicker`, with the `useCalendar` hook (React) and composable (Vue) for building your own month view. Behaviour lives in two new headless primitives, `@mild-ui/primitives/calendar` (month grid, Arrow, PageUp/PageDown, Home/End navigation, min/max, single and range selection) and `@mild-ui/primitives/time` (hour, minute and AM/PM spinbutton segments with stepping, typing and min/max). Days are plain calendar values and labels come from `Intl`, so a date never shifts with the time zone (tested in UTC and Asia/Jakarta) and the week starts on Monday for `id-ID`. The pickers open a dialog anchored with the positioner and stacked with the overlay layers. Styles ship in `@mild-ui/core` on semantic and tone tokens.
