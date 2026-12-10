---
"@mild-ui/core": minor
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/tokens": minor
---

Combobox, MultiSelect, TagsInput, CommandPalette, Drawer, CopyButton, ColorPicker and FileUpload; the TimePicker's list of hours and minutes, and its time range.

- `@mild-ui/primitives/combobox` (new): `createCombobox`, the WAI-ARIA combobox pattern with list autocomplete, built on `./listbox`: the input keeps focus and owns `aria-activedescendant`; Down Arrow opens the list (on the selected or the first option) and moves, Up Arrow opens on the last and moves back, Alt+Down Arrow opens, Enter picks, Escape closes and then clears, typing opens and filters (`matchesQuery`: every word, any case or accent, keywords); `allowCustomValue`, `autoHighlight`, `multiple` (toggles, `aria-multiselectable`, `onBackspaceEmpty`) and `inline` (always shown).
- `@mild-ui/primitives/listbox`: `focusElement` (another element keeps focus and owns `aria-activedescendant`), `keyboard: false`, `manageSelection: false`, and `move`, `first`, `last`, `setActiveValue`, `selectActive`; hidden options are skipped, an option that becomes disabled stops being active, the active option is scrolled into view (`data-active` marks it).
- New primitives: `tags-input` (`createTagsInput`, `mergeTags`, `splitTags`), `color-picker` (`createColorArea`, a 2D slider, and hex / RGB / HSV conversions), `file-upload` (`validateFiles` with messages, `createDropZone`, `createFileList` with Delete / Backspace and focus moved on), `clipboard` (`copyText`, `createCopyButton`, `ClipboardError` with "unavailable" / "blocked") and `hotkey` (`createHotkey` for Ctrl+K / ⌘K).
- `@mild-ui/primitives/time-field`: `min` and `max` times; the minute is pulled into the range of the hour, and locked (`aria-readonly`) when only one is possible; `settleTime`, `timeRanges`, `isTimeInRange`.
- `TimePicker` (React and Vue): a button opens the hours and the minutes as two listboxes in a popover (an hour, then a minute). **The time now runs from 00:00 to 12:00 by default** (`min`, `max`): the hours go to 12 and at 12 the minute is 00 and cannot change, so 12:59 cannot be picked. Pass `max="23:59"` for the whole day, as before (`minTime` / `maxTime` on `DateTimePicker`). A value outside the range is shown and marked invalid.
- `Combobox`, `MultiSelect`, `TagsInput`, `CommandPalette`, `Drawer` (+ `DrawerContent`), `CopyButton`, `ColorPicker` and `FileUpload` in React and Vue, with shared DOM cases and keyboard contracts.
- `@mild-ui/core`: `_combobox.scss`, `_multi-select.scss`, `_tags-input.scss`, `_command-palette.scss`, `_drawer.scss`, `_copy-button.scss`, `_color-picker.scss` and `_file-upload.scss`, each reading only its own tokens; the time picker's list.
- `@mild-ui/tokens`: `--mild-combobox-*`, `--mild-multi-select-*`, `--mild-tags-input-*`, `--mild-command-palette-*`, `--mild-drawer-*`, `--mild-copy-button-*`, `--mild-color-picker-*`, `--mild-file-upload-*`, and the time picker's list.
