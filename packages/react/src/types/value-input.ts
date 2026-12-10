// Slider, RangeSlider, Rating, NumberInput and PinInput component types.

export type ValueInputSize = "sm" | "md" | "lg";
export type SliderOrientation = "horizontal" | "vertical";

interface SliderBaseProps {
  /** Default `0`. */
  min?: number;
  /** Default `100`. */
  max?: number;
  /** Default `1`. */
  step?: number;
  /** Steps moved by PageUp / PageDown. Default `10`. */
  largeStep?: number;
  /** Default `"horizontal"`. */
  orientation?: SliderOrientation;
  /** Default `"md"`. */
  size?: ValueInputSize;
  disabled?: boolean;
  /** Text a screen reader reads for a value (`aria-valuetext`). Default: the number. */
  getValueText?: (value: number) => string;
}

export interface SliderCoreProps extends SliderBaseProps {
  value?: number;
  defaultValue?: number;
  /** Called while the value changes (keys, drag). */
  onValueChange?: (value: number) => void;
  /** Called when a change is done (a key, the end of a drag). */
  onValueCommit?: (value: number) => void;
  /** Show the value next to the slider. */
  showValue?: boolean;
  /** Submits the value through a hidden input. */
  name?: string;
}

export interface RangeSliderCoreProps extends SliderBaseProps {
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  /** Smallest distance between the thumbs, in steps. Default `0`. */
  minStepsBetween?: number;
  /** Names of the two thumbs. Default `["Minimum", "Maximum"]`. */
  thumbLabels?: [string, string];
  /** Submits the values through two hidden inputs (`name`, twice). */
  name?: string;
}

export interface RatingCoreProps {
  /** The number of stars checked; `0` for none. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Number of stars. Default `5`. */
  max?: number;
  /** The group's name. Default `"Rating"`. */
  label?: string;
  /** Show the value as an image of stars (`role="img"`), not a control. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Default `"md"`. */
  size?: ValueInputSize;
  /** Submits the value through a hidden input. */
  name?: string;
}

export interface NumberInputCoreProps {
  /** The number, or `null` for an empty field. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Default `1`. */
  step?: number;
  /** Steps moved by PageUp / PageDown. Default `10`. */
  largeStep?: number;
  /**
   * Locale the text is read and written in: in `"id-ID"`, "1.500" is fifteen hundred. Default:
   * the runtime's (set it when the page is server-rendered).
   */
  locale?: string;
  /** `Intl.NumberFormat` options (`{ style: "currency", currency: "EUR" }`, digits, ...). */
  formatOptions?: Intl.NumberFormatOptions;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: ValueInputSize;
  /** Hide the increase / decrease buttons. */
  hideStepper?: boolean;
  /** Submits the number (not the formatted text) through a hidden input. */
  name?: string;
}

export type PinInputType = "numeric" | "alphanumeric";

export interface PinInputCoreProps {
  /** The code. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the code when every box is filled. */
  onComplete?: (value: string) => void;
  /** Number of boxes. Default `4`. */
  length?: number;
  /** Default `"numeric"`. */
  type?: PinInputType;
  /** Hide the characters (`type="password"`). */
  mask?: boolean;
  /** The group's name. Default `"Verification code"`. */
  label?: string;
  /** Shown in empty boxes. */
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: ValueInputSize;
  /** Submits the code through a hidden input. */
  name?: string;
}
