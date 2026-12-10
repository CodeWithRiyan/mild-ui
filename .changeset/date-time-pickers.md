---
"@mild-ui/core": minor
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/tokens": minor
---

Calendar, DatePicker, DateRangePicker, TimePicker and DateTimePicker.

- `@mild-ui/primitives/calendar` (new): plain dates (`{ year, month, day }`) counted in integer days since 1970, so no date math depends on the runtime's time zone (`addDays`, `addMonths`, `compareDates`, `dayOfWeek`, `monthGrid` with Monday-first weeks, `toISODate` / `parseISODate`, `clampDate`, `isDateUnavailable`); names and parsing in the locale through `./intl` (`monthLabel`, `weekdayNames`, `formatPlainDate`, `datePlaceholder`, `parsePlainDate` in the locale's field order with any separators); IANA time zones (`todayIn`, `zonedDateTime`, `toInstant` with daylight-saving gaps moved forward and overlaps taking the earlier instant, `timeZoneOffsetLabel`); and `createCalendar`, the keyboard of the WAI-ARIA date picker grid (roving tab stop, arrows, PageUp / PageDown with Shift for years, Home / End, Enter / Space, min / max and disabled days).
- `@mild-ui/primitives/time-field` (new): `createTimeField`, an hour and a minute spinbutton, 24-hour: arrows wrap (`minuteStep`), PageUp / PageDown, Home / End, typed digits move on to the next segment, Backspace empties; `parseTime` / `formatTime`.
- `Calendar`, `DatePicker` (a field typed in the locale's order plus a calendar in a dialog), `DateRangePicker`, `TimePicker` and `DateTimePicker` (an instant shown on the clock of `timeZone`, with the zone's name) in React and Vue (`onValueChange` in React, `v-model` in Vue). Dates are ISO strings, times "HH:mm", the DateTimePicker's value a `Date`. Nothing reads the runtime's time zone while server-rendering or hydrating (UTC until then), so the server and the browser agree in every zone.
- `@mild-ui/core`: `_calendar.scss`, `_date-picker.scss`, `_date-range-picker.scss`, `_time-picker.scss` and `_date-time-picker.scss`, each reading only its own tokens.
- `@mild-ui/tokens`: `--mild-calendar-*`, `--mild-date-picker-*`, `--mild-date-range-picker-*`, `--mild-time-picker-*` and `--mild-date-time-picker-*`.
- `pnpm test:timezones` runs the date and time tests in eleven time zones (UTC+14 to UTC-11, half- and quarter-hour offsets, daylight saving, and Indonesia's WIB, WITA and WIT); `e2e/interactions/dates.spec.ts` does the same in a browser.
