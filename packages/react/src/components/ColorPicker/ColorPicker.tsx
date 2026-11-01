"use client";

// packages/react/src/components/ColorPicker/ColorPicker.tsx
import * as React from "react";
import { hsvToHex, normalizeHex, type Hsv } from "@mild-ui/primitives/color";
import type { ColorPickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { DEFAULT_COLOR, DEFAULT_COLOR_LABELS, resolveHsv } from "../../utils/color-picker";
import { useControllableState } from "../../hooks/useControllableState";
import { useOpenState } from "../../hooks/useOpenState";
import { usePickerLayer } from "../../hooks/usePickerLayer";
import { Portal } from "../Portal";
import { ColorPickerPanel } from "./ColorPickerPanel";

export interface ColorPickerProps
  extends
    ColorPickerCoreProps,
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      keyof ColorPickerCoreProps | "children" | "defaultValue"
    > {}

/**
 * Pick a colour from a popup with hue, saturation and brightness sliders (native range inputs, so
 * the slider keys work as in the [APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)),
 * a hex field and optional preset swatches. The value is always `#rrggbb`. Name the trigger with
 * `aria-label`; the current colour is read after it.
 */
export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>((props, ref) => {
  const {
    value,
    defaultValue = DEFAULT_COLOR,
    onValueChange,
    swatches = [],
    labels,
    open: openProp,
    defaultOpen,
    onOpenChange,
    size = "md",
    invalid = false,
    disabled = false,
    name,
    container,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...rest
  } = props;
  const text = { ...DEFAULT_COLOR_LABELS, ...labels };
  const panelId = React.useId();
  const valueId = React.useId();
  const [color, setColor] = useControllableState<string>(
    value === undefined ? undefined : (normalizeHex(value) ?? DEFAULT_COLOR),
    normalizeHex(defaultValue) ?? DEFAULT_COLOR,
    onValueChange,
  );
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const [trigger, setTrigger] = React.useState<HTMLButtonElement | null>(null);
  const [panel, setPanel] = React.useState<HTMLDivElement | null>(null);
  const hsvRef = React.useRef<Hsv | null>(null);
  const hsv = resolveHsv(color, hsvRef.current);
  hsvRef.current = hsv;
  const isOpen = open && !disabled;

  const close = (restoreFocus = true): void => {
    setOpen(false);
    if (restoreFocus) trigger?.focus();
  };
  usePickerLayer(isOpen ? trigger : null, isOpen ? panel : null, (reason) =>
    close(reason === "escape"),
  );
  React.useEffect(() => {
    panel?.querySelector<HTMLElement>("input")?.focus();
  }, [panel]);

  const changeHsv = (next: Hsv): void => {
    hsvRef.current = next;
    setColor(hsvToHex(next));
  };
  const changeHex = (hex: string): void => {
    hsvRef.current = null;
    setColor(hex);
  };

  return (
    <div ref={ref} className={cn("mild-color-picker", className)} {...rest}>
      <button
        ref={setTrigger}
        type="button"
        className={cn(
          "mild-color-picker__trigger",
          `mild-color-picker__trigger--${size}`,
          isOpen && "mild-color-picker__trigger--open",
          invalid && "mild-color-picker__trigger--error",
        )}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        data-invalid={invalid ? "" : undefined}
        aria-label={ariaLabel ? `${ariaLabel}, ${color}` : undefined}
        aria-labelledby={ariaLabelledBy && !ariaLabel ? `${ariaLabelledBy} ${valueId}` : undefined}
        onClick={() => (isOpen ? close() : setOpen(true))}
      >
        <span
          className="mild-color-picker__swatch"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        <span id={valueId} className="mild-color-picker__value">
          {color}
        </span>
      </button>
      {name && <input type="hidden" name={name} value={color} />}
      {isOpen && (
        <Portal container={container}>
          <ColorPickerPanel
            id={panelId}
            label={ariaLabel ?? text.dialog}
            value={color}
            hsv={hsv}
            swatches={swatches}
            labels={text}
            panelRef={setPanel}
            onHsvChange={changeHsv}
            onHexChange={changeHex}
          />
        </Portal>
      )}
    </div>
  );
});
ColorPicker.displayName = "ColorPicker";
