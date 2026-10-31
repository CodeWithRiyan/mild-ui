// packages/vue/src/types/slider.ts
import type { Size } from "./common";

export type SliderOrientation = "horizontal" | "vertical";
export type SliderDirection = "ltr" | "rtl";

/** Props shared by `Slider` and `RangeSlider`. Other attributes go to the root element. */
export interface SliderBaseProps {
  /** Lowest value. Defaults to `0`. */
  min?: number;
  /** Highest value. Defaults to `100`. */
  max?: number;
  /** Arrow key increment, and the grid values snap to. Defaults to `1`. */
  step?: number;
  /** PageUp/PageDown increment. Defaults to a tenth of the range. */
  largeStep?: number;
  size?: Size;
  /** Defaults to `"horizontal"`. */
  orientation?: SliderOrientation;
  /** Text direction for arrow keys and pointer. Defaults to the computed direction. */
  dir?: SliderDirection;
  disabled?: boolean;
  /** Marks the thumbs `aria-invalid` and paints the slider as an error. */
  invalid?: boolean;
  /** Submits each value through a hidden input with this name. */
  name?: string;
  /** Spoken value, e.g. `(value) => `${value} percent``. Defaults to the number. */
  getValueText?: (value: number) => string;
  /** Accessible name (`aria-label`). On `Slider` it names the thumb; on `RangeSlider` the group. */
  ariaLabel?: string;
  /** Accessible name by reference (`aria-labelledby`). */
  ariaLabelledby?: string;
}

export interface SliderProps extends SliderBaseProps {
  /** `v-model`. Makes the slider controlled. */
  modelValue?: number;
  /** Initial value when uncontrolled. Defaults to `min`. */
  defaultValue?: number;
}

export interface RangeSliderProps extends SliderBaseProps {
  /** `v-model`: `[low, high]`. Makes the slider controlled. */
  modelValue?: readonly [number, number];
  /** Initial `[low, high]` when uncontrolled. Defaults to `[min, max]`. */
  defaultValue?: readonly [number, number];
  /** Accessible names of the two thumbs. Defaults to `["Minimum", "Maximum"]`. */
  thumbLabels?: readonly [string, string];
}

/** @internal Props of the shared rail, range and thumbs. */
export interface SliderControlProps extends SliderBaseProps {
  values: readonly number[];
  thumbLabels: readonly (string | undefined)[];
  thumbLabelledby?: string;
}
