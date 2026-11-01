// ColorPicker types.
import type { Size } from "./common";
import type { PortalContainer } from "./portal";

export interface ColorPickerLabels {
  /** Name of the hue slider. */
  hue: string;
  /** Name of the saturation slider. */
  saturation: string;
  /** Name of the brightness slider. */
  brightness: string;
  /** Name of the hex text field. */
  hex: string;
  /** Name of the group of preset swatches. */
  swatches: string;
  /** Name of the popup when the trigger has no `aria-label`. */
  dialog: string;
}

export interface ColorPickerProps {
  /** `v-model`: the colour as `#rrggbb`. Makes the colour controlled. */
  modelValue?: string;
  /** The initial colour. Default `"#000000"`. */
  defaultValue?: string;
  /** Preset colours offered as buttons, any hex that `parseHex` reads. */
  swatches?: string[];
  /** Replaces the English strings. */
  labels?: Partial<ColorPickerLabels>;
  /** `v-model:open`: whether the popup is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Accessible name of the trigger; also the dialog's name. */
  ariaLabel?: string;
  /** Id of the element that labels the trigger. */
  ariaLabelledby?: string;
  /** Id of the element that describes the trigger, e.g. a hint or an error message. */
  ariaDescribedby?: string;
  size?: Size;
  invalid?: boolean;
  disabled?: boolean;
  /** Submits the colour through a hidden input with this name. */
  name?: string;
  /** Where the popup is mounted. Default `document.body`. */
  container?: PortalContainer;
}
