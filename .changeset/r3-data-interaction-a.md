---
"@mild-ui/primitives": minor
"@mild-ui/core": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
---

Adds `Stepper`, `TreeView`, `TransferList` and `Carousel` to React and Vue. `Stepper` shows progress through ordered steps (`aria-current="step"`, state named in text, polite announcement, optional clickable and linear navigation). `TreeView` follows the WAI-ARIA tree pattern with every key (Arrow, Home, End, `*`, type-ahead, Enter and Space) and a `virtualized` mode that reuses the virtual-list primitive, so 10,000 rows render only what is in view. `TransferList` moves items between two multi-select listboxes with search, keyboard moves and announcements. `Carousel` follows the carousel pattern with a pause button, tab-style indicators, and no autoplay under reduced motion, on hover or on focus. All four ship empty, loading and error states, styles on semantic and tone tokens, and four headless primitives: `@mild-ui/primitives/stepper`, `/tree`, `/transfer-list` and `/carousel`. React Calendar-related Vue test coverage also grows.
