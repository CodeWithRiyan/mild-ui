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

export interface ColorPickerCoreProps {
  /** The colour as `#rrggbb` (controlled). */
  value?: string;
  /** The initial colour. Default `"#000000"`. */
  defaultValue?: string;
  /** Called with the new `#rrggbb` colour. */
  onValueChange?: (value: string) => void;
  /** Preset colours offered as buttons, any hex that `parseHex` reads. */
  swatches?: string[];
  /** Replaces the English strings. */
  labels?: Partial<ColorPickerLabels>;
  /** Open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  size?: Size;
  invalid?: boolean;
  disabled?: boolean;
  /** Submits the colour through a hidden input with this name. */
  name?: string;
  /** Where the popup is mounted. Default `document.body`. */
  container?: PortalContainer;
}
