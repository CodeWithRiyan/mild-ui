# @mild-ui/tokens

## 1.3.0

### Minor Changes

- cd57177: Component tokens and a high-contrast theme.

  - `@mild-ui/tokens`: every core component has a `src/components/<name>.json` (exported as `@mild-ui/tokens/components/<name>`) that maps its surfaces (background, foreground, border, focus, ring, radius, per part, variant and state) and the scale values it uses to semantic tokens. They build to `--mild-<name>-*` in `tokens.css`, `$mild-<name>-*` in `_tokens.scss` and `mild-<name>-*` in `tokens.json`. The default theme's roles (`semantics/light.json`) are now part of the build, and `semantics/high-contrast.json` is emitted as a `[data-theme="high-contrast"]` block in `tokens.css` and as `"high-contrast:<name>"` entries in `tokens.json`. The high-contrast theme now also darkens the brand accent and the success, danger and warning text/fill shades, overrides a few component tokens, and uses a light `accent` surface with black text, so every foreground/background pair reaches 4.5:1. New primitives: `border-width`, `outline-width`, `ring-offset-width`.
  - `@mild-ui/core`: each component partial reads only its own `--mild-<component>-*` tokens (declared in `:root` and on every `[data-theme]` element, generated from `@mild-ui/tokens`; enforced by the `mild/component-tokens-only` Stylelint rule). Light and dark render as before. New `[data-theme="high-contrast"]` theme, in the full stylesheet and as `@mild-ui/core/themes/high-contrast`. The ScrollArea's internal `--mild-scrollbar-*` properties are renamed `--mild-scroll-area-scrollbar-*`, and the `focus-ring` and `interactive-transitions` mixins now take the component name.
  - `@mild-ui/react`, `@mild-ui/vue`: `ThemeProvider`, `ColorModeScript` and `getColorModeScript` accept the `"high-contrast"` color mode (`data-theme="high-contrast"`, light `color-scheme`), and the color-mode context has an `isHighContrast` flag. React's button focus ring now reads the button's ring tokens.

- cd57177: Combobox, MultiSelect, TagsInput, CommandPalette, Drawer, CopyButton, ColorPicker and FileUpload; the TimePicker's list of hours and minutes, and its time range.

  - `@mild-ui/primitives/combobox` (new): `createCombobox`, the WAI-ARIA combobox pattern with list autocomplete, built on `./listbox`: the input keeps focus and owns `aria-activedescendant`; Down Arrow opens the list (on the selected or the first option) and moves, Up Arrow opens on the last and moves back, Alt+Down Arrow opens, Enter picks, Escape closes and then clears, typing opens and filters (`matchesQuery`: every word, any case or accent, keywords); `allowCustomValue`, `autoHighlight`, `multiple` (toggles, `aria-multiselectable`, `onBackspaceEmpty`) and `inline` (always shown).
  - `@mild-ui/primitives/listbox`: `focusElement` (another element keeps focus and owns `aria-activedescendant`), `keyboard: false`, `manageSelection: false`, and `move`, `first`, `last`, `setActiveValue`, `selectActive`; hidden options are skipped, an option that becomes disabled stops being active, the active option is scrolled into view (`data-active` marks it).
  - New primitives: `tags-input` (`createTagsInput`, `mergeTags`, `splitTags`), `color-picker` (`createColorArea`, a 2D slider, and hex / RGB / HSV conversions), `file-upload` (`validateFiles` with messages, `createDropZone`, `createFileList` with Delete / Backspace and focus moved on), `clipboard` (`copyText`, `createCopyButton`, `ClipboardError` with "unavailable" / "blocked") and `hotkey` (`createHotkey` for Ctrl+K / ⌘K).
  - `@mild-ui/primitives/time-field`: `min` and `max` times; the minute is pulled into the range of the hour, and locked (`aria-readonly`) when only one is possible; `settleTime`, `timeRanges`, `isTimeInRange`.
  - `TimePicker` (React and Vue): a button opens the hours and the minutes as two listboxes in a popover (an hour, then a minute). **The time now runs from 00:00 to 12:00 by default** (`min`, `max`): the hours go to 12 and at 12 the minute is 00 and cannot change, so 12:59 cannot be picked. Pass `max="23:59"` for the whole day, as before (`minTime` / `maxTime` on `DateTimePicker`). A value outside the range is shown and marked invalid.
  - `Combobox`, `MultiSelect`, `TagsInput`, `CommandPalette`, `Drawer` (+ `DrawerContent`), `CopyButton`, `ColorPicker` and `FileUpload` in React and Vue, with shared DOM cases and keyboard contracts.
  - `@mild-ui/core`: `_combobox.scss`, `_multi-select.scss`, `_tags-input.scss`, `_command-palette.scss`, `_drawer.scss`, `_copy-button.scss`, `_color-picker.scss` and `_file-upload.scss`, each reading only its own tokens; the time picker's list.
  - `@mild-ui/tokens`: `--mild-combobox-*`, `--mild-multi-select-*`, `--mild-tags-input-*`, `--mild-command-palette-*`, `--mild-drawer-*`, `--mild-copy-button-*`, `--mild-color-picker-*`, `--mild-file-upload-*`, and the time picker's list.

- cd57177: Calendar, DatePicker, DateRangePicker, TimePicker and DateTimePicker.

  - `@mild-ui/primitives/calendar` (new): plain dates (`{ year, month, day }`) counted in integer days since 1970, so no date math depends on the runtime's time zone (`addDays`, `addMonths`, `compareDates`, `dayOfWeek`, `monthGrid` with Monday-first weeks, `toISODate` / `parseISODate`, `clampDate`, `isDateUnavailable`); names and parsing in the locale through `./intl` (`monthLabel`, `weekdayNames`, `formatPlainDate`, `datePlaceholder`, `parsePlainDate` in the locale's field order with any separators); IANA time zones (`todayIn`, `zonedDateTime`, `toInstant` with daylight-saving gaps moved forward and overlaps taking the earlier instant, `timeZoneOffsetLabel`); and `createCalendar`, the keyboard of the WAI-ARIA date picker grid (roving tab stop, arrows, PageUp / PageDown with Shift for years, Home / End, Enter / Space, min / max and disabled days).
  - `@mild-ui/primitives/time-field` (new): `createTimeField`, an hour and a minute spinbutton, 24-hour: arrows wrap (`minuteStep`), PageUp / PageDown, Home / End, typed digits move on to the next segment, Backspace empties; `parseTime` / `formatTime`.
  - `Calendar`, `DatePicker` (a field typed in the locale's order plus a calendar in a dialog), `DateRangePicker`, `TimePicker` and `DateTimePicker` (an instant shown on the clock of `timeZone`, with the zone's name) in React and Vue (`onValueChange` in React, `v-model` in Vue). Dates are ISO strings, times "HH:mm", the DateTimePicker's value a `Date`. Nothing reads the runtime's time zone while server-rendering or hydrating (UTC until then), so the server and the browser agree in every zone.
  - `@mild-ui/core`: `_calendar.scss`, `_date-picker.scss`, `_date-range-picker.scss`, `_time-picker.scss` and `_date-time-picker.scss`, each reading only its own tokens.
  - `@mild-ui/tokens`: `--mild-calendar-*`, `--mild-date-picker-*`, `--mild-date-range-picker-*`, `--mild-time-picker-*` and `--mild-date-time-picker-*`.
  - `pnpm test:timezones` runs the date and time tests in eleven time zones (UTC+14 to UTC-11, half- and quarter-hour offsets, daylight saving, and Indonesia's WIB, WITA and WIT); `e2e/interactions/dates.spec.ts` does the same in a browser.

- cd57177: Popover, HoverCard, Menu and ContextMenu.

  - `@mild-ui/primitives/popover` (new): `createPopover`, a non-modal dialog anchored to its trigger (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`): focus moves in, Escape and outside clicks close it (through the overlay stack), optional focus trap, focus back to the trigger.
  - `@mild-ui/primitives/hover-card` (new): `createHoverCard`, a supplementary preview that opens after 700 ms of hover or on focus and closes 300 ms after the pointer leaves. It adds no ARIA relation to its trigger: it must never hold the only copy of important content.
  - `@mild-ui/primitives/menu` (new): `createMenu`, the WAI-ARIA menu button and menu patterns: ArrowUp / ArrowDown (wrapping), Home / End, typeahead, Enter and Space (Space keeps checkbox and radio items open), submenus with ArrowRight / ArrowLeft, Escape, Tab; checkbox and radio items; disabled items stay focusable; a context-menu mode that opens at the pointer (`contextTarget`, `openAt`) or at the focused element with the menu key / Shift+F10.
  - `@mild-ui/primitives/positioner`: `placeElement` also takes a rectangle (a pointer position); new `watchMoves` (follows layout shifts, once per animation frame) and `cssLength`. The tooltip, popover, hover card and menu follow their trigger through layout shifts.
  - `@mild-ui/primitives/overlay-stack`: `containsAbove`; a dialog's focus trap now lets focus into an overlay opened above it (a popover or a menu opened from the dialog).
  - `Popover`, `HoverCard`, `Menu` (with `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup` / `MenuRadioItem`, `MenuGroup`, `MenuLabel`, `MenuSeparator`, `MenuSub` / `MenuSubTrigger` / `MenuSubContent`) and `ContextMenu` in React and Vue. `onOpenChange` in React is `update:open` (`v-model:open`) in Vue; their content renders through `Portal`.
  - `@mild-ui/core`: `_popover.scss`, `_hover-card.scss`, `_menu.scss` and `_context-menu.scss`, each reading only its own tokens.
  - `@mild-ui/tokens`: `--mild-popover-*`, `--mild-hover-card-*`, `--mild-menu-*` and `--mild-context-menu-*` component tokens.

- cd57177: Slider, RangeSlider, Rating, NumberInput and PinInput.

  - `@mild-ui/primitives/slider` (new): `createSlider`, one or more thumbs (`role="slider"` with `aria-valuenow` / `aria-valuetext` / `aria-valuemin` / `aria-valuemax`); `min`, `max` and `step` with clamping and snapping (`snapToStep`, `percentOf`, `valueAtRatio`); arrows move one step, PageUp / PageDown ten (`largeStep`), Home / End to the ends; pressing and dragging the track. With two thumbs each is bounded by the other (they never cross; `minStepsBetween`).
  - `@mild-ui/primitives/number-input` (new): `createNumberInput`, a `role="spinbutton"` text field: ArrowUp / ArrowDown one step, PageUp / PageDown ten, Home / End to min / max, increase and decrease buttons; the text is parsed and formatted in the locale with `./intl` ("1.500" is fifteen hundred in id-ID), with currency and percent formats read back.
  - `@mild-ui/primitives/pin-input` (new): `createPinInput`, one box per character: typing moves forward, Backspace on an empty box moves back and clears it, paste (and an autofilled code) spreads the characters, `autocomplete="one-time-code"` and `inputmode="numeric"`, `onComplete`.
  - `Slider`, `RangeSlider`, `Rating` (a radio group of stars, or `readOnly` an image of the value), `NumberInput` and `PinInput` in React and Vue (`onValueChange` in React, `v-model` in Vue).
  - `@mild-ui/core`: `_slider.scss`, `_range-slider.scss`, `_rating.scss`, `_number-input.scss` and `_pin-input.scss`, each reading only its own tokens.
  - `@mild-ui/tokens`: `--mild-slider-*`, `--mild-range-slider-*`, `--mild-rating-*`, `--mild-number-input-*` and `--mild-pin-input-*`.

### Patch Changes

- cd57177: Internal tooling, plus three small fixes it turned up.

  - Tooling (no change to the published APIs): `pnpm test` compares the public API of `@mild-ui/react` and `@mild-ui/vue` (runtime exports of `src/index.ts` and type-only exports of the built `dist/index.d.*`) with a committed snapshot; `pnpm check:packages` fails when a component folder has no `<Name>.test.*` or no shared `<name>.cases.ts`, or when a runtime dependency is a version range; `pnpm test:coverage` gates coverage at 90% lines and 85% branches.
  - `@mild-ui/tokens`: `semantics/dark.json` is emitted too, as a `[data-theme="dark"]` block in `tokens.css` and `"dark:<name>"` entries in `tokens.json`.
  - `@mild-ui/react`: `clsx` is pinned to `2.1.1`. `Button` implements its typed `asChild` prop: the single child element (a link) becomes the button instead of being nested inside a `<button>` with an unknown `asChild` attribute.

## 1.2.0

## 1.1.0

## 1.0.0

## 0.6.0

### Minor Changes

- New package: the design tokens as JSON.

  - `src/primitives/*.json` and `src/semantics/*.json` hold every value from `@mild-ui/core`'s Sass token maps (colors, typography, spacing, dimensions, elevation, radius, breakpoints, animation), in the Design Tokens Community Group format; semantic tokens reference primitives with `{color.blue.500}`-style aliases.
  - `src/semantics/{light,dark,high-contrast}.json` define the 15 theme roles (`background`, `foreground`, `muted`, `border`, `input`, `ring`, `card`, `popover`, `accent`, `destructive` and their `-foreground` pairs). `scripts/check-contrast.ts` (`pnpm test`) verifies every text and UI pair against WCAG 2.x (4.5:1 / 3:1) and fails on regressions; the light and dark files differ from core's theme SCSS where the original values did not pass, and say so in their `$description`.
  - `pnpm build` runs Style Dictionary and emits `dist/tokens.css` (custom properties), `dist/_tokens.scss` (`$mild-*` variables), `dist/tokens.json` (flat) and `dist/tokens.ts` (`as const`), exported as `./css`, `./scss`, `./json` and `./ts`.
