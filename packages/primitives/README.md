# @mild-ui/primitives

Accessible UI primitives for [mild-ui](https://github.com/CodeWithRiyan/mild-ui), as plain DOM behaviour. No framework, no runtime dependencies: each primitive takes elements you already rendered, wires up the ARIA attributes and keyboard handling, and hands back a small imperative API.

```bash
npm install @mild-ui/primitives
```

## Primitives

| Import                             | Factory                                                         | WAI-ARIA Authoring Practices pattern                                                                                                                                                                                                                                                                                                                |
| ---------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@mild-ui/primitives/checkbox`     | `createCheckbox`                                                | [Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) (incl. mixed state)                                                                                                                                                                                                                                                                  |
| `@mild-ui/primitives/radio-group`  | `createRadioGroup`                                              | [Radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) (roving tabindex)                                                                                                                                                                                                                                                                    |
| `@mild-ui/primitives/switch`       | `createSwitch`                                                  | [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)                                                                                                                                                                                                                                                                                          |
| `@mild-ui/primitives/listbox`      | `createListbox`                                                 | [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) (typeahead)                                                                                                                                                                                                                                                                            |
| `@mild-ui/primitives/toggle-group` | `createToggleGroup`                                             | [Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) (`aria-pressed`) + [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) keyboard                                                                                                                                                                                                 |
| `@mild-ui/primitives/tabs`         | `createTabs`                                                    | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) (automatic / manual activation)                                                                                                                                                                                                                                                              |
| `@mild-ui/primitives/accordion`    | `createAccordion`                                               | [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)                                                                                                                                                                                                                                                                                    |
| `@mild-ui/primitives/dialog`       | `createDialog`                                                  | [Dialog (modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): focus trap, Escape, return focus, scroll lock, nesting                                                                                                                                                                                                                    |
| `@mild-ui/primitives/tooltip`      | `createTooltip`                                                 | [Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/)                                                                                                                                                                                                                                                                                        |
| `@mild-ui/primitives/toast`        | `createToastTimer`                                              | [Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/): auto-dismiss that pauses on hover and focus                                                                                                                                                                                                                                               |
| `@mild-ui/primitives/field`        | `createField`                                                   | [Names and descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/)                                                                                                                                                                                                                                                         |
| `@mild-ui/primitives/popover`      | `createPopover`                                                 | Non-modal [dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) anchored to a [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) button: `aria-expanded` / `aria-controls`, optional focus trap                                                                                                                          |
| `@mild-ui/primitives/hover-card`   | `createHoverCard`                                               | Supplementary preview: 700 ms hover delay, focus opens it, 300 ms close delay, no ARIA relation                                                                                                                                                                                                                                                     |
| `@mild-ui/primitives/menu`         | `createMenu`                                                    | [Menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/) + [Menu](https://www.w3.org/WAI/ARIA/apg/patterns/menu/): typeahead, checkbox / radio items, submenus, context menu                                                                                                                                                             |
| `@mild-ui/primitives/slider`       | `createSlider`                                                  | [Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) and [multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/): min / max / step, clamping, thumbs that never cross                                                                                                                                               |
| `@mild-ui/primitives/number-input` | `createNumberInput`                                             | [Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), parsed and formatted in the locale with `./intl`                                                                                                                                                                                                                                |
| `@mild-ui/primitives/pin-input`    | `createPinInput`                                                | One box per character: auto-advance, Backspace back, paste spreads the code, `autocomplete="one-time-code"`                                                                                                                                                                                                                                         |
| `@mild-ui/primitives/calendar`     | `createCalendar`, date math, `parsePlainDate`, `toInstant`, ... | [Date picker grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): roving tab stop, arrows / Page / Home / End, min / max; plain dates counted in integer days (no local-time `Date`), names and parsing in the locale with `./intl`, IANA time zones (today, wall clock to instant with DST gaps and overlaps) |
| `@mild-ui/primitives/time-field`   | `createTimeField`                                               | An hour and a minute [spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), 24-hour: arrows wrap, typed digits move on, Backspace empties; `min` / `max` (the minute locked when only one is possible); `settleTime`, `timeRanges`                                                                                                     |
| `@mild-ui/primitives/combobox`     | `createCombobox`, `matchesQuery`                                | [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with list autocomplete, on `./listbox`: focus stays in the input, `aria-activedescendant`, Down / Up / Enter / Escape, several values, an inline list                                                                                                                                |
| `@mild-ui/primitives/tags-input`   | `createTagsInput`, `mergeTags`, `splitTags`                     | Enter or a comma adds a tag, Backspace removes the last, a paste splits on commas; duplicates, a maximum and a validator with messages                                                                                                                                                                                                              |
| `@mild-ui/primitives/color-picker` | `createColorArea`, `hexToHsv`, `hsvToHex`, ...                  | A 2D slider (`role="slider"`, `aria-roledescription="2D slider"`) for saturation and brightness, by keyboard and pointer; hex / RGB / HSV conversions                                                                                                                                                                                               |
| `@mild-ui/primitives/file-upload`  | `createDropZone`, `createFileList`, `validateFiles`             | `accept`, size and count checks with messages; a drop zone; a list with one tab stop where Delete or Backspace removes the focused file                                                                                                                                                                                                             |
| `@mild-ui/primitives/clipboard`    | `copyText`, `createCopyButton`, `ClipboardError`                | `navigator.clipboard.writeText` with a clear error when the clipboard is missing or blocked                                                                                                                                                                                                                                                         |
| `@mild-ui/primitives/hotkey`       | `createHotkey`, `matchesHotkey`                                 | A global shortcut such as Ctrl+K / ⌘K                                                                                                                                                                                                                                                                                                               |

Utilities the primitives (and your own overlays) build on:

| Import                              | Exports                                                                                     | What it does                                                                                                                           |
| ----------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `@mild-ui/primitives/overlay-stack` | `createOverlay`, `getOverlays`, `getTopOverlay`, `getScrollLockCount`                       | The open overlays in order: Escape and outside clicks go to the top one only, counted scroll lock, focus back to the trigger           |
| `@mild-ui/primitives/positioner`    | `computePosition`, `placeElement`, `autoPlace`, `watchMoves`, `parsePlacement`, `cssLength` | Places a floating element on a side and alignment of a reference: flip when it does not fit, shift inside the viewport, arrow offset   |
| `@mild-ui/primitives/intl`          | `formatNumber`, `formatCurrency`, `formatDate`, `parseNumber`, `getNumberFormat`, ...       | Cached `Intl` formatters; `formatDate` requires an explicit IANA time zone, `parseNumber` reads numbers the way the locale writes them |

Every primitive links its pattern in a doc comment at the top of its source file.

## One import pulls in one primitive

There is no barrel entry and the primitives do not import each other, so importing one costs you exactly one module:

```js
import { createCheckbox } from "@mild-ui/primitives/checkbox";
```

The overlays are the exception, on purpose: `dialog` imports `overlay-stack`, and `tooltip`, `popover`, `hover-card` and `menu` import `overlay-stack` and `positioner`, so that every overlay on the page shares one stack, `number-input` imports `intl` to read and write numbers in the locale, `calendar` imports it for month and day names, and `combobox` is built on `listbox`. `src/isolation.test.ts` enforces this: it bundles each entry with esbuild and asserts the reported module graph (`metafile.inputs`) is exactly that file plus its declared dependencies, and that the emitted code imports nothing else (relative `.js` specifiers only, no `require`). The build is `tsc` with no bundling, so `dist/` keeps the same one-file-per-primitive shape.

## Usage

Each factory takes the element(s) to drive and returns a controller. Nothing renders DOM for you.

```js
import { createCheckbox } from "@mild-ui/primitives/checkbox";

const checkbox = createCheckbox({
  element: document.querySelector("#terms"),
  checked: "mixed", // true | false | "mixed"
  onChange: (checked) => console.log(checked),
});

checkbox.getChecked(); // "mixed"
checkbox.toggle(); // mixed -> true, per the APG tri-state example
checkbox.setChecked(false); // updates the DOM, does not call onChange
checkbox.destroy(); // removes listeners
```

Callbacks fire for user interaction only. The `set*` methods are for syncing state you own, so they never call back into you.

Radios and options are found in the DOM by role (`[role="radio"]`, `[role="option"]`), and their value comes from `data-value`, falling back to text content:

```js
import { createListbox } from "@mild-ui/primitives/listbox";

const listbox = createListbox({
  element: document.querySelector("#fruit"),
  onChange: (value) => console.log(value),
  onEscape: () => close(),
});
```

`createField` wires a control to its label, description and error message, and keeps the error out of `aria-describedby` until the field is actually invalid:

```js
import { createField } from "@mild-ui/primitives/field";

const field = createField({ control, label, description, error, id: "email" });
field.ids; // { control: "email", label: "email-label", ... }
field.setInvalid(true); // aria-invalid="true", error id appended to aria-describedby
```

### Overlays: the stack and the positioner

Every open dialog and tooltip joins one stack (shared through `globalThis`, so two copies of the package still agree). Escape and clicks outside go to the top overlay only, so nested overlays close one at a time; the page scroll stays locked while any locking overlay is open; closing an overlay returns focus to the element that had it when the overlay opened. Your own overlays can join:

```js
import { createOverlay } from "@mild-ui/primitives/overlay-stack";

const overlay = createOverlay({
  element: popover,
  inside: () => [button], // clicks on these are not "outside"
  onEscape: () => close(),
  onOutsideClick: () => close(),
});
// ... on close:
overlay.destroy(); // leaves the stack, focus back to `button`
```

Elements marked `data-mild-overlay-branch` (the toast region) never count as outside.

`computePosition` is the geometry, with no DOM: rectangles in, position out.

```js
import { computePosition, placeElement } from "@mild-ui/primitives/positioner";

computePosition({
  reference: { x: 100, y: 10, width: 80, height: 32 },
  floating: { width: 120, height: 28 },
  viewport: { x: 0, y: 0, width: 1280, height: 800 },
  side: "top",
  align: "center",
  offset: 8,
  arrow: { size: 10 },
});
// -> { x: 80, y: 50, side: "bottom", flipped: true, shifted: 0, arrow: { x: 55, y: null }, ... }

placeElement(button, tooltip, { side: "top", offset: 8 }); // measures and writes left / top
```

### Menu

```js
import { createMenu } from "@mild-ui/primitives/menu";

// <button id="file">File</button>
// <div id="file-menu" hidden>
//   <div role="menuitem">New</div>
//   <div role="menuitem" aria-haspopup="menu" aria-controls="recent">Open recent</div>
//   <div role="menuitemcheckbox" aria-checked="true">Autosave</div>
// </div>
// <div id="recent" role="menu" hidden>...</div>
const menu = createMenu({
  menu: document.querySelector("#file-menu"),
  trigger: document.querySelector("#file"),
  onOpenChange: (open) => (document.querySelector("#file-menu").hidden = !open),
});
```

Activating an item (click, Enter, Space) dispatches a click on it: handle selection, or toggle `aria-checked`, in the item's click listener. `createMenu({ menu, contextTarget: area })` makes it a context menu; `menu.openAt({ x, y })` opens it anywhere.

### Intl

```js
import { formatCurrency, formatDate, formatNumber, parseNumber } from "@mild-ui/primitives/intl";

formatNumber(1234.5, { locale: "de-DE" }); // "1.234,5"
formatCurrency(9.99, "EUR", { locale: "fr-FR" }); // "9,99 €"
formatDate(new Date("2025-01-01T04:30:00Z"), { locale: "en-US", timeZone: "America/New_York" }); // "Dec 31, 2024"
parseNumber("1.234,5", { locale: "de-DE" }); // 1234.5
```

Formatters are built once per locale and options and reused. `formatDate` refuses to guess the time zone: the server and the browser would print different days for the same instant.

### Calendar and time field

```js
import {
  createCalendar,
  monthGrid,
  parsePlainDate,
  toISODate,
  toInstant,
  todayIn,
  zonedDateTime,
} from "@mild-ui/primitives/calendar";
import { createTimeField } from "@mild-ui/primitives/time-field";

monthGrid(2025, 1); // the weeks of January 2025, Monday first, as { year, month, day }
parsePlainDate("31/1/2025", "id-ID"); // { year: 2025, month: 1, day: 31 }
todayIn("Pacific/Kiritimati"); // today on that clock, whatever the runtime's zone
toInstant({ year: 2025, month: 3, day: 9 }, { hour: 2, minute: 30 }, "America/New_York");
// 2025-03-09T07:30Z: 02:30 does not exist that night (clocks spring ahead), so 03:30 EDT
zonedDateTime(Date.UTC(2025, 0, 15, 2, 30), "Asia/Jakarta"); // 2025-01-15 09:30

// Cells are the grid's [data-date="YYYY-MM-DD"] descendants; you render the month.
const calendar = createCalendar({
  element: table,
  focusedDate: { year: 2025, month: 1, day: 15 },
  min: { year: 2025, month: 1, day: 1 },
  onFocusChange: (date) => showMonthOf(date), // then calendar.update()
  onSelect: (date) => pick(toISODate(date)),
});

// [data-segment="hour"] and [data-segment="minute"] spinbuttons; you render their text.
createTimeField({
  element: group,
  minuteStep: 5,
  onChange: ({ hour, minute }) => show(hour, minute),
});
```

Plain dates never go through `Date` in local time: days are counted from 1970-01-01 with integer math, so the grid, `addMonths` and the parsing give the same answer in every time zone the code runs in. `Date` is used only as a UTC instant for `Intl` and, with an explicit IANA zone, for `todayIn`, `zonedDateTime` and `toInstant` (a time in a daylight-saving gap is the instant just after it; in an overlap, the earlier one).

### Combobox

```js
import { createCombobox, matchesQuery } from "@mild-ui/primitives/combobox";

// The input keeps focus; the listbox's [role="option"][data-value] children are the suggestions.
const combobox = createCombobox({
  input,
  listbox,
  onInputChange: (text) => render(options.filter((o) => matchesQuery(o.label, text))),
  onOpenChange: (open) => (listbox.hidden = !open),
  onSelect: (value) => pick(value),
});
// After rendering the options (filtered, opened): re-read them and place the active option.
combobox.refresh();
```

Down Arrow opens the list and moves, Up Arrow moves back, Enter picks the active option, Escape closes the list and then clears the input; the active option is the input's `aria-activedescendant`. `multiple: true` keeps the list open on a pick (`aria-multiselectable`, you render `aria-selected`), `inline: true` always shows it (a command palette), `allowCustomValue` commits typed text on Enter.

## Tests

```bash
pnpm --filter @mild-ui/primitives test            # vitest + jsdom
pnpm --filter @mild-ui/primitives test:coverage   # same, with the coverage gate
```

Tests run in vitest against jsdom and never import a framework or a testing library; they build DOM with `document.createElement` and drive it with real `KeyboardEvent`/`MouseEvent` dispatches. Coverage is enforced **per file** (`thresholds.perFile`) at 90% lines, branches, functions and statements, so a thoroughly tested primitive cannot cover for a thin one.

## License

MIT
