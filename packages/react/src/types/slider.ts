// Slider and RangeSlider component types
import type * as React from "react";
import type { Size } from "./common";

export type SliderOrientation = "horizontal" | "vertical";
export type SliderDirection = "ltr" | "rtl";

/** Props shared by `Slider` and `RangeSlider`. Other attributes go to the root element. */
export interface SliderBaseProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "dir"
> {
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
}

export interface SliderProps extends SliderBaseProps {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. Defaults to `min`. */
  defaultValue?: number;
  /** Called on every change while dragging or pressing keys. */
  onValueChange?: (value: number) => void;
  /** Called when a drag or key press settles. */
  onValueCommit?: (value: number) => void;
}

export interface RangeSliderProps extends SliderBaseProps {
  /** Controlled `[low, high]`. */
  value?: readonly [number, number];
  /** Initial `[low, high]` when uncontrolled. Defaults to `[min, max]`. */
  defaultValue?: readonly [number, number];
  onValueChange?: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  /** Accessible names of the two thumbs. Defaults to `["Minimum", "Maximum"]`. */
  thumbLabels?: readonly [string, string];
}
