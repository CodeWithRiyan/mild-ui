# @mild-ui/react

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

- cd57177: `Button` keeps its label while `loading`: the spinner is drawn over the (faded) label instead of replacing it, so a loading button still has an accessible name, as in `@mild-ui/vue`. Found by the new axe suite (`packages/react/src/a11y.test.tsx`), which checks every shared case of every component in the light, dark and high-contrast themes; keyboard behaviour of every interactive component is now pinned by shared contracts in `packages/test-cases/src/keyboard/` and run against both frameworks.
- cd57177: Internal tooling only: Playwright visual regression of every React and Vue Storybook story (light, dark and high-contrast), Next.js and Nuxt template builds checked for hydration warnings, the same 90% per-file coverage gate (lines, branches, functions, statements) for React as for Vue, and the React components now share one internal ref helper. No change to the public API.
- cd57177: Internal tooling, plus three small fixes it turned up.

  - Tooling (no change to the published APIs): `pnpm test` compares the public API of `@mild-ui/react` and `@mild-ui/vue` (runtime exports of `src/index.ts` and type-only exports of the built `dist/index.d.*`) with a committed snapshot; `pnpm check:packages` fails when a component folder has no `<Name>.test.*` or no shared `<name>.cases.ts`, or when a runtime dependency is a version range; `pnpm test:coverage` gates coverage at 90% lines and 85% branches.
  - `@mild-ui/tokens`: `semantics/dark.json` is emitted too, as a `[data-theme="dark"]` block in `tokens.css` and `"dark:<name>"` entries in `tokens.json`.
  - `@mild-ui/react`: `clsx` is pinned to `2.1.1`. `Button` implements its typed `asChild` prop: the single child element (a link) becomes the button instead of being nested inside a `<button>` with an unknown `asChild` attribute.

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

### Patch Changes

- @mild-ui/primitives@1.2.0

## 1.1.0

### Minor Changes

- Server rendering, App Router and bundle size.

  - Every component now renders with `react-dom/server` and hydrates without a warning; `src/ssr.test.tsx` enforces it for each component and for a whole page. Portals (`Dialog`, `AlertDialog`, toast regions) mount after hydration through the new `useHydrated()` hook; `ThemeProvider` renders the default color mode on the server and applies the stored choice after mount; `Textarea` and the dialog parts use an isomorphic layout effect.
  - Next.js App Router: every built module starts with `"use client"`, so the package is one Client Component boundary (verified by `pnpm check:packages`). A complete App Router app lives in `templates/next-app-router`.
  - The build now preserves modules (one file per source module) and the JavaScript is side-effect free, so bundlers keep only the components you import: `Button` costs ~1.2 KB gzipped instead of the whole ~26 KB bundle. `pnpm size` enforces a per-component gzip budget (`size-budget.json`).

- Basic input components: `Textarea`, `IconButton`, `ButtonGroup`, `CloseButton`, `InputGroup` (+ `InputLeftAddon`, `InputRightAddon`, `InputLeftElement`, `InputRightElement`), `SegmentedControl`, `Toggle` and `ToggleGroup` (+ `ToggleGroupItem`).

  - `@mild-ui/primitives/toggle-group`: new `createToggleGroup` primitive (`aria-pressed` items, one tab stop, Arrow/Home/End keys, single or multiple selection).
  - `SegmentedControl` is a radio group driven by `createRadioGroup`; `ToggleGroup` is driven by `createToggleGroup`.
  - `ButtonGroup` hands `size`, `variant` and `disabled` to the buttons inside it; `Button` and `IconButton` read them as defaults.
  - `InputGroup` shares its `size` with the `Input` inside, and can be the child of a `FormField`: `FormControl` now wires the field to the control found inside a wrapper, and `InputGroup` passes `id`/`name`/`required` through to the input.
  - `Textarea` has the same variants, sizes and states as `Input`, plus `resize` and `autoResize`.
  - Core: new `_textarea`, `_icon-button`, `_close-button`, `_button-group`, `_input-group`, `_segmented-control` and `_toggle` component stylesheets.

- Data display components: `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter`, `CardMedia`), `Badge`, `Tag` (+ `TagCloseButton`), `Avatar`, `AvatarGroup`, `Image`, `Stat` (+ `StatGroup`) and `Map`.

  - `Image` loads lazily by default and degrades gracefully: `fallbackSrc` first, then a `fallback` placeholder; `ratio` fills a fixed-ratio frame without remounting the picture.
  - `Avatar` falls back to the initials (or a person icon) while loading and on error; `AvatarGroup` hands down its size and shows a "+N" overflow beyond `max`.
  - `Tag` renders a keyboard-reachable remove button named after the label; `Stat` announces its trend in words.
  - `Map` embeds OpenStreetMap (no key, no script) in a titled, lazy iframe with a link to the full map; `src` for other providers, `fallback` to skip the embed.
  - Core: new `_badge`, `_tag`, `_avatar`, `_image`, `_stat` and `_map` stylesheets; `Card` maps onto the existing `_card` contract.

- Feedback, overlay and disclosure components: `Alert`, `Spinner`, `Progress`, `CircularProgress`, `Skeleton` (+ `SkeletonText`), `Toast` (`ToastProvider`, `useToast`, `ToastRegion`), `Dialog` (+ parts), `AlertDialog` (+ parts), `Tooltip`, `Tabs` (+ parts), `Accordion` (+ parts) and `Collapsible` (+ parts).

  - New primitives, each following its WAI-ARIA Authoring Practices pattern: `@mild-ui/primitives/dialog` (focus trap, Escape, return focus to the trigger, scroll lock, nested dialogs closing one at a time), `tooltip`, `tabs` (automatic / manual activation), `accordion`, and `toast` (an auto-dismiss timer that pauses while hovered or focused).
  - `Dialog` renders through a portal; `AlertDialog` is `role="alertdialog"`, ignores overlay clicks and focuses `leastDestructiveRef`.
  - Toasts stack per placement (`max`, oldest dropped), auto-dismiss with a pause on hover/focus, and carry a keyboard-reachable close button.
  - `useMachine` now returns a stable object, so composing its ref no longer recreates the primitive on every render.
  - Core: new `_progress`, `_circular-progress`, `_skeleton`, `_toast`, `_tooltip` and `_collapsible` stylesheets; `_accordion` gains the heading wrapper and hidden-panel rules, `_modal` the alert variant, `_spinner` a visually hidden label; `_link` now uses the real transition token.

- Layout components: `Stack`, `Flex`, `Grid` (+ `GridItem`), `Container`, `Divider`, `AspectRatio` and `ScrollArea`.

  - All are polymorphic (`as`) and take design tokens only for spacing and sizes, like `Box`.
  - `Grid` columns and `GridItem` spans can be set per breakpoint (`{ base: 1, md: 2, lg: 3 }`).
  - `Divider` renders `role="separator"` with `aria-orientation`, supports a `label` on the line, and `decorative` hides it from assistive technology.
  - `ScrollArea` is keyboard-focusable and ships themed, slim scrollbars (`auto` / `always` / `hover` / `hidden`).
  - Core: new `_stack`, `_flex`, `_grid`, `_container`, `_divider`, `_aspect-ratio` and `_scroll-area` component stylesheets, a shared `flex-modifiers` mixin, and `--mild-breakpoint-*` custom properties generated from the breakpoint tokens.

- Typography and navigation components: `Heading`, `Link`, `Breadcrumb` (+ `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbSeparator`), `Code`, `Kbd` and `List` (+ `ListItem`).

  - All are polymorphic (`as`) and keep the token-only style-prop rule.
  - `Heading`: `level` picks both the element (`h1`..`h6`) and the default size, so the document outline and the visual size stay independent (`<Heading level={1} size="lg">`).
  - `Link`: `underline` (`none`/`hover`/`always`), `external` (adds `target="_blank"` + `rel="noopener noreferrer"`), `plain`, and `disabled` (inert but still a link). Works with router links through `as`.
  - `Breadcrumb`: `nav[aria-label] > ol` with `aria-hidden` separators inserted automatically and `aria-current="page"` on the last step; use `items` or compose the parts.
  - `Code` (inline or `block`), `Kbd`, and `List`/`ListItem` (`ordered`, `marker`, `unstyled`, token `spacing`, per-item `icon`).
  - Core: new `_heading`, `_link`, `_breadcrumb`, `_code`, `_kbd` and `_list` component stylesheets.

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @mild-ui/primitives@1.1.0

## 1.0.0

### Major Changes

- 1.0 stabilization. See MIGRATION-1.0.md for the full list; highlights:

  - Theme: one API (`ThemeProvider` + `useTheme` + `useColorMode`), `defaultColorMode`/controlled `colorMode`, system mode follows the OS live, `ColorModeScript` anti-flicker script, theme overrides written with the core variable names.
  - Form: no react-hook-form / Radix Slot dependency; `FormField` links label, description and error automatically through `@mild-ui/primitives/field`.
  - Button: primary variant no longer renders transparent; `loading` sets `aria-busy` and blocks clicks without `disabled`.
  - Box / Text: polymorphic `as`; Box style props accept design tokens only.
  - Label: clicking focuses/activates custom controls; required marker announced once.
  - InputPassword: toggle keeps focus on the input. Input: `isInvalid`/`isReadOnly` mapped to the DOM.
  - Core: checkbox/radio/switch/select/form stylesheets rewritten for the primitive-driven markup; dimension tokens moved to `--mild-dimension-*`.

### Patch Changes

- @mild-ui/primitives@1.0.0

## 0.6.0

### Minor Changes

- `Checkbox`, `Switch`, `Radio`/`RadioGroup`, `Select` and the `Form` field wiring are now built on `@mild-ui/primitives` through a new `useMachine` hook, so roles, `aria-*` attributes and keyboard behaviour have a single source of truth. `lucide-react`, `tailwind-merge` and the Radix checkbox/radio-group/select/switch packages are no longer dependencies.

  - Icons come through props, with small inline SVG defaults: `Checkbox` (`icon`, `indeterminateIcon`), `RadioGroupItem` (`indicator`), `Switch` (`thumbIcon`), `Select` (`icon`, `itemIndicator`), `SelectItem` (`indicator`), `InputPassword` (`visibleIcon`, `hiddenIcon`).
  - `useMachine(create, options, sync?, deps?)` is exported for building your own components on the primitives.
  - `Select` adds composable `SelectRoot` and `SelectValue`; its popup renders in place instead of in a portal.
  - `cn` is now `clsx` alone. The design system's `mild-*` classes were never Tailwind classes, so no merging behaviour is lost.
  - Changes to be aware of: `Checkbox`, `Switch` and `RadioGroupItem` render a `<span>` with the proper role, so a forwarded `ref` is an `HTMLSpanElement` (was `HTMLButtonElement`); `Select` is now a `forwardRef` component; form controls get `id`, `aria-describedby` and `aria-invalid` from the field primitive on mount rather than in server-rendered markup.

### Patch Changes

- Updated dependencies
  - @mild-ui/primitives@0.6.0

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
