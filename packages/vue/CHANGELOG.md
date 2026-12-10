# @mild-ui/vue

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

- cd57177: Overlay stack, positioner, Intl helpers and `Portal`.

  - `@mild-ui/primitives/overlay-stack` (new): the open overlays in the order they opened. Escape and outside clicks go to the top overlay only, the page scroll lock is counted across overlays, and each overlay returns focus to its trigger when it closes. Shared through `globalThis`, so two copies of the package still share one stack. Elements marked `data-mild-overlay-branch` (the toast region) never count as outside.
  - `@mild-ui/primitives/positioner` (new): `computePosition` places a floating element on a side and alignment of a reference, flips it when it does not fit, shifts it inside the viewport and returns the arrow offset (pure geometry, no DOM); `placeElement` and `autoPlace` measure and write it.
  - `@mild-ui/primitives/intl` (new): cached `Intl` formatters: `formatNumber`, `formatCurrency`, `formatDate` (with a required IANA `timeZone`), `parseNumber`, plus `getNumberFormat` / `getDateTimeFormat`.
  - `createDialog` joins the overlay stack (new option `closeOnOutsideClick`); `createTooltip` joins it while open (Escape and outside clicks hide it) and places the tooltip with the positioner (new options `placement`, `offset`, `padding`, `arrow`, `position`; new methods `update` and `setPlacement`). `dialog` and `tooltip` now import these two modules; every other primitive is still a single module.
  - `Portal` (new, React and Vue): React renders its children into `document.body` (or `container`) with `createPortal`; Vue teleports its content (`to`, default `"body"`) behind a mounted guard. Both render nothing on the server and mount the content once hydrated; `disabled` renders it in place.
  - `Dialog`, `AlertDialog` and `Tooltip` (React and Vue) use the overlay stack: nested overlays close one at a time from the top with Escape (a tooltip inside a dialog first, then the dialog), and an overlay click closes the topmost dialog only. Dialogs render through `Portal`. `Tooltip` flips to the other side when there is no room and stays inside the viewport.
  - `@mild-ui/core`: a tooltip placed by the positioner (`[data-side]`) drops the CSS placement offsets.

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

- Updated dependencies [cd57177]
- Updated dependencies [cd57177]
- Updated dependencies [cd57177]
- Updated dependencies [cd57177]
- Updated dependencies [cd57177]
  - @mild-ui/primitives@1.3.0

## 1.2.0

### Minor Changes

- `Table` and `DataTable` for React and Vue.

  - `Table` (`variant` `simple`/`striped`/`outline`, `size`, `hoverable`, `stickyHeader`, `ui.container`) renders a `<table>` inside a horizontally scrolling `.mild-table-container`, with `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow` (`selected` -> `aria-selected`), `TableHead` (`align`, `numeric`, `sort` -> `aria-sort`, `scope`) and `TableCell` parts.
  - `DataTable` renders `columns` + `rows` and follows the WAI-ARIA APG sortable table: a real `<button>` inside each sortable `<th aria-sort>`, ascending first then descending, controlled (`sort`/`onSortChange`, `v-model:sort`) or uncontrolled (`defaultSort`). `selectable` adds a primitives-driven `Checkbox` per row and a tri-state select-all header (`selectedKeys`/`onSelectionChange`, `v-model:selectedKeys`, `defaultSelectedKeys`, `rowKey`, `selectionLabel`, `selectAllLabel`). `emptyMessage` spans every column when there are no rows; `loading` marks the table `aria-busy` and shows a `Spinner` labelled `loadingMessage`. Cells can be customised with `renderCell` (React and Vue) or the `cell` slot (Vue).
  - Sorting helpers `sortValueOf`, `compareSortValues`, `sortRows` (numbers numerically, strings naturally, nullish last, stable) and `nextSort` are exported from both packages.
  - Core ships the `mild-table` / `mild-data-table` styles; `@mild-ui/test-cases` gains `table` and `data-table` cases shared by both frameworks.

- Custom class and style on every Vue component.

  - Every component merges a caller `class` and `style` (the React `className`/`style`) onto one documented element: the root, or the control for Checkbox, Switch, RadioGroupItem and Select. A contract test covers every export.
  - New per-part `ui` class maps, matching the existing Switch/InputPassword/Label ones: `Checkbox` (`container`, `checkbox`, `indicator`, `label`), `Radio`/`RadioGroup` (`container`, `items`), `RadioGroupItem` (`container`, `radio`, `indicator`, `label`), `Select` (`root`, `trigger`, `value`, `icon`, `content`, `item`), `SelectTrigger` (`icon`) and `FormField` (`label`, `control`, `description`, `message`).
  - `ThemeProvider` takes an optional `as` element (`as="div"`), which renders a `.mild-theme-provider` root that accepts `class` and `style`; without it the provider still renders no element, like the React one.

- Feedback, overlay, disclosure and data display components for Vue, matching the React ones: `Alert`, `Spinner`, `Progress`, `CircularProgress`, `Skeleton` (+ `SkeletonText`), `Toast` (`ToastProvider`, `useToast`, `ToastRegion`), `Dialog` (+ parts), `AlertDialog` (+ parts), `Tooltip`, `Tabs` (+ parts), `Accordion` (+ parts), `Collapsible` (+ parts), `Card` (+ parts), `Badge`, `Tag` (+ `TagCloseButton`), `Avatar`, `AvatarGroup`, `Image` and `Stat` (+ `StatGroup`).

  - Behaviour comes from the primitives: `@mild-ui/primitives/dialog` (focus trap, Escape, return focus, scroll lock, nesting), `tooltip`, `tabs`, `accordion` and `toast` (auto-dismiss that pauses on hover/focus).
  - Dialogs and toast regions render through `<Teleport to="body">` after mount, so server rendering emits nothing for them and hydration stays clean. `initialFocus` / `finalFocus` / `leastDestructive` take an element or a getter, so template refs can be read when the dialog opens.
  - `Image` loads lazily by default and degrades gracefully: `fallbackSrc` first, then a `fallback` slot. `Avatar` falls back to the initials (or a person icon); `AvatarGroup` hands down its size and shows a "+N" overflow beyond `max`.
  - Every component ships with its test file (shared `@mild-ui/test-cases`, keyboard tests for Dialog, Tabs, Accordion and Tooltip, axe-core in both themes, server rendering), the class/style contract, and a Storybook story.

- Layout components for Vue: `Stack`, `Flex`, `Grid` (+ `GridItem`), `Container`, `Divider`, `AspectRatio` and `ScrollArea`, matching the React ones.

  - All are polymorphic (`as`) and take design tokens only for spacing and sizes, like `Box`; caller `class` and `style` merge with the component's own.
  - `Grid` columns and `GridItem` spans can be set per breakpoint (`{ base: 1, md: 2, lg: 3 }`).
  - `Divider` renders `role="separator"` with `aria-orientation`, supports a `label` (prop or slot) on the line, and `decorative` hides it from assistive technology; a void `as="hr"` gets no children.
  - `ScrollArea` is keyboard-focusable (`tabindex="0"`, overridable) and ships themed, slim scrollbars (`auto` / `always` / `hover` / `hidden`).
  - Shared helpers `flexModifierClasses`, `responsiveClasses`, `shortAlignment` and `toCssAspectRatio` are exported.
  - Each component has its test file (shared `@mild-ui/test-cases`, axe-core in both themes, server rendering) under the 90% per-file coverage gate, and a Storybook story.

- `Map` for Vue, matching the React one: an OpenStreetMap embed (no API key, no script) in a fixed-ratio `figure` named by `title`, with a link to the full map. `src` embeds another provider; `fallback` and `caption` are available as props or slots. The `boundingBox`, `openStreetMapEmbedUrl` and `openStreetMapUrl` helpers are exported. Every React component now has its Vue counterpart.
- Stabilize the first twelve Vue components on `@mild-ui/primitives` and the core stylesheet.

  - New: `Switch`, `InputPassword`, `Label`, `Text`, `Box`, `Form` (+ `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `useFormField`), `RadioGroupItem`, the Select parts (`SelectRoot`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`), `useTheme`, `useColorMode`, `ColorModeScript` / `getColorModeScript`, and the `useMachine` composable that binds a primitive to a template ref.
  - Rebuilt: `Button`, `Checkbox`, `Radio` / `RadioGroup`, `Select`, `Input` and `ThemeProvider` now emit the `mild-*` classes `@mild-ui/core` styles (the previous Tailwind class names were never painted by the core stylesheet) and take their behaviour from `@mild-ui/primitives`: tri-state checkbox, roving-tabindex radio group, select-only combobox with a listbox popup (Arrow/Home/End, typeahead, Escape), all per the WAI-ARIA Authoring Practices. A loading `Button` keeps its label as its accessible name.
  - Breaking: the runtime dependencies `@vueuse/core`, `lucide-vue-next`, `clsx` and `tailwind-merge` are gone, as are the Tailwind class builders (`checkboxStyles`, `inputStyles`, `selectTriggerStyles`, ...); `cn` stays. `Select` takes `modelValue` (v-model) instead of `value`; `Radio` is a group (`items` or `RadioGroupItem` children) instead of a single native radio; `ThemeProvider` takes `defaultColorMode` / `colorMode` (`v-model:colorMode`) / `theme` / `storageKey` and writes `data-theme` on `<html>` (the old `config` / `setConfig` slot API is replaced by `theme` and `useTheme()`; `defaultTheme` still works as an alias of `defaultColorMode`). `Button`'s `leading-icon` / `trailing-icon` slots are now `leftIcon` / `rightIcon` (the old names still work).
  - Tests: every component has a test file running the shared `@mild-ui/test-cases`, keyboard tests for Checkbox, Radio, Switch and Select, and an axe-core check in the light and dark theme; coverage is gated per file at 90%. `pnpm test:vue:matrix` runs the suite on the committed Vue version and on `vue@latest` (also verified on 3.3 and 3.4); CI runs the matrix.

- Typography, navigation and basic input components for Vue, matching the React ones: `Heading`, `Link`, `Breadcrumb` (+ `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbSeparator`), `Code`, `Kbd`, `List` (+ `ListItem`), `Textarea`, `IconButton`, `ButtonGroup` (+ `useButtonGroup`), `CloseButton`, `InputGroup` (+ `InputAddon`, `InputLeftAddon`, `InputRightAddon`, `InputElement`, `InputLeftElement`, `InputRightElement`, `useInputGroup`), `SegmentedControl`, `Toggle` and `ToggleGroup` (+ `ToggleGroupItem`, `useToggleGroup`).

  - `SegmentedControl` is a radio group driven by `@mild-ui/primitives/radio-group`; `ToggleGroup` is driven by `@mild-ui/primitives/toggle-group` (`aria-pressed` items, one tab stop, Arrow/Home/End keys, single or multiple selection, `v-model`).
  - `ButtonGroup` hands `size`, `variant` and `disabled` to the `Button`s and `IconButton`s inside it; their own props still win. `Button`'s `variant`, `size` and `disabled` props therefore no longer default at the prop level (the rendered defaults are unchanged: primary, md, enabled).
  - `InputGroup` shares its `size` with the `Input` inside, detects its addon/element children, and can be the child of a `FormField`: the field wiring (`id`, `name`, `required`) passes through to the input.
  - `Link` takes a router component through `as` and only sets `href` when given one; `Breadcrumb` takes a `separator` prop or slot; `Textarea` supports `autoResize`; `Toggle` is controlled with `v-model:pressed`.
  - Every component ships with its test file (shared `@mild-ui/test-cases`, WAI-ARIA keyboard tests for SegmentedControl and ToggleGroup, axe-core in both themes, server rendering), the class/style contract, and a Storybook story.

### Patch Changes

- @mild-ui/primitives@1.2.0

## 1.1.0

## 1.0.0

## 0.6.0

## 0.5.1

### Patch Changes

- 4cf76b4: Supported Node.js versions are now 20, 22, and 24 (`engines.node`: `^20.0.0 || ^22.0.0 || >=24.0.0`). Node 18 reached end-of-life in April 2025 and is no longer tested. The published code and runtime dependencies are unchanged.

## 0.5.0

### Minor Changes

- 85402d2: R1A foundation release.

  - `@mild-ui/vue` now exports `Checkbox`, `Input`, `Radio`, `RadioGroup`, `Select`, and `ThemeProvider` by name.
  - `@mild-ui/react` ships `dist/index.mjs` and `dist/index.cjs` with matching type declarations, includes its compiled CSS (`@mild-ui/react/styles`) again, no longer bundles its dependencies, and supports React 19 as a peer.
  - `@mild-ui/vue` adds an `exports` map and no longer bundles its dependencies.
  - `@mild-ui/core` no longer ships the unfinished Flutter and React Native outputs (`./flutter*`, `./react-native*` exports removed).
  - All packages declare `engines.node >= 18` and complete repository metadata.
