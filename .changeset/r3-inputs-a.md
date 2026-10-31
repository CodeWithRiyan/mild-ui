---
"@mild-ui/primitives": minor
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
---

Adds the first batch of advanced inputs to React and Vue: `Slider`, `RangeSlider`, `Rating`, `NumberInput` and `PinInput`. Behaviour lives in three new headless primitives, `@mild-ui/primitives/slider` (Arrow, PageUp/PageDown, Home/End and drag, with multi-thumb support), `@mild-ui/primitives/number-input` (spinbutton that rejects non-numeric typing) and `@mild-ui/primitives/pin-input` (one cell per character, paste and `autocomplete="one-time-code"`); `Rating` reuses the radio group primitive. `NumberInput` formats and reads numbers per locale (en-US and id-ID) through new `parseNumber`, `isNumberDraft` and `numberSymbols` helpers in `@mild-ui/primitives/i18n`. Styles ship in `@mild-ui/core` on semantic and tone tokens.
