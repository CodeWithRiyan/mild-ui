---
"@mild-ui/primitives": minor
---

Adds the shared building blocks for the advanced components. `@mild-ui/primitives/positioner` places a floating element next to a reference (flip, shift, arrow, width match) on `@floating-ui/dom`, the only runtime dependency the library allows. `@mild-ui/primitives/i18n` formats dates, times and numbers and resolves the first day of the week through `Intl` (en-US and id-ID, UTC and Asia/Jakarta), with no date library. The public API report now locks only the public variant, so declarations tagged `@beta` stay out of it.
