---
"@mild-ui/core": minor
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/tokens": minor
---

Slider, RangeSlider, Rating, NumberInput and PinInput.

- `@mild-ui/primitives/slider` (new): `createSlider`, one or more thumbs (`role="slider"` with `aria-valuenow` / `aria-valuetext` / `aria-valuemin` / `aria-valuemax`); `min`, `max` and `step` with clamping and snapping (`snapToStep`, `percentOf`, `valueAtRatio`); arrows move one step, PageUp / PageDown ten (`largeStep`), Home / End to the ends; pressing and dragging the track. With two thumbs each is bounded by the other (they never cross; `minStepsBetween`).
- `@mild-ui/primitives/number-input` (new): `createNumberInput`, a `role="spinbutton"` text field: ArrowUp / ArrowDown one step, PageUp / PageDown ten, Home / End to min / max, increase and decrease buttons; the text is parsed and formatted in the locale with `./intl` ("1.500" is fifteen hundred in id-ID), with currency and percent formats read back.
- `@mild-ui/primitives/pin-input` (new): `createPinInput`, one box per character: typing moves forward, Backspace on an empty box moves back and clears it, paste (and an autofilled code) spreads the characters, `autocomplete="one-time-code"` and `inputmode="numeric"`, `onComplete`.
- `Slider`, `RangeSlider`, `Rating` (a radio group of stars, or `readOnly` an image of the value), `NumberInput` and `PinInput` in React and Vue (`onValueChange` in React, `v-model` in Vue).
- `@mild-ui/core`: `_slider.scss`, `_range-slider.scss`, `_rating.scss`, `_number-input.scss` and `_pin-input.scss`, each reading only its own tokens.
- `@mild-ui/tokens`: `--mild-slider-*`, `--mild-range-slider-*`, `--mild-rating-*`, `--mild-number-input-*` and `--mild-pin-input-*`.
