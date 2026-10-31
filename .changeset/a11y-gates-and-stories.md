---
"@mild-ui/react": patch
---

`Button` keeps its label in the DOM while `loading` (the stylesheet fades it under the spinner), so a loading button no longer loses its accessible name. React now runs axe-core (light and dark theme) over every shared case, and user-event keyboard tests cover each key of the WAI-ARIA pattern for Checkbox, Radio, Select, Switch, SegmentedControl, Toggle, ToggleGroup, Accordion, Collapsible and AlertDialog in both frameworks.
