---
"@mild-ui/primitives": minor
"@mild-ui/react": minor
"@mild-ui/vue": minor
"@mild-ui/core": patch
---

Overlay stack, positioner, Intl helpers and `Portal`.

- `@mild-ui/primitives/overlay-stack` (new): the open overlays in the order they opened. Escape and outside clicks go to the top overlay only, the page scroll lock is counted across overlays, and each overlay returns focus to its trigger when it closes. Shared through `globalThis`, so two copies of the package still share one stack. Elements marked `data-mild-overlay-branch` (the toast region) never count as outside.
- `@mild-ui/primitives/positioner` (new): `computePosition` places a floating element on a side and alignment of a reference, flips it when it does not fit, shifts it inside the viewport and returns the arrow offset (pure geometry, no DOM); `placeElement` and `autoPlace` measure and write it.
- `@mild-ui/primitives/intl` (new): cached `Intl` formatters: `formatNumber`, `formatCurrency`, `formatDate` (with a required IANA `timeZone`), `parseNumber`, plus `getNumberFormat` / `getDateTimeFormat`.
- `createDialog` joins the overlay stack (new option `closeOnOutsideClick`); `createTooltip` joins it while open (Escape and outside clicks hide it) and places the tooltip with the positioner (new options `placement`, `offset`, `padding`, `arrow`, `position`; new methods `update` and `setPlacement`). `dialog` and `tooltip` now import these two modules; every other primitive is still a single module.
- `Portal` (new, React and Vue): React renders its children into `document.body` (or `container`) with `createPortal`; Vue teleports its content (`to`, default `"body"`) behind a mounted guard. Both render nothing on the server and mount the content once hydrated; `disabled` renders it in place.
- `Dialog`, `AlertDialog` and `Tooltip` (React and Vue) use the overlay stack: nested overlays close one at a time from the top with Escape (a tooltip inside a dialog first, then the dialog), and an overlay click closes the topmost dialog only. Dialogs render through `Portal`. `Tooltip` flips to the other side when there is no room and stays inside the viewport.
- `@mild-ui/core`: a tooltip placed by the positioner (`[data-side]`) drops the CSS placement offsets.
