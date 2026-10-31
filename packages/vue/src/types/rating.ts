// packages/vue/src/types/rating.ts
import type { Size } from "./common";

export interface RatingProps {
  /** `v-model`: the rating, `0` for none. Makes the rating controlled. */
  modelValue?: number;
  /** Initial value when uncontrolled. Defaults to `0`. */
  defaultValue?: number;
  /** Number of stars. Defaults to `5`. */
  count?: number;
  size?: Size;
  /** Shows the value as a single image and takes it out of the tab order. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Marks the group `aria-invalid`. */
  invalid?: boolean;
  /** Submits the value through a hidden input with this name. */
  name?: string;
  /** Accessible name of one star. Defaults to "1 star", "2 stars", ... */
  getItemLabel?: (value: number, count: number) => string;
  /** Accessible name of a read-only rating. Defaults to "3 out of 5 stars". */
  getValueLabel?: (value: number, count: number) => string;
}
