"use client";

// packages/react/src/components/ColorPicker/ColorPicker.tsx
//
// A colour picker: a two-dimensional slider for saturation and brightness
// (`@mild-ui/primitives/color-picker`), a hue slider (the Slider component,
// `@mild-ui/primitives/slider`) and a hex field. Every control works by keyboard. The colour is
// kept as HSV so the hue survives a grey or black; the value is "#rrggbb".
import * as React from "react";
import {
  createColorArea,
  hexToHsv,
  hsvToHex,
  parseHex,
  toHex,
  type ColorAreaValue,
  type HSV,
} from "@mild-ui/primitives/color-picker";
import type { ColorPickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { Slider } from "../Slider";

export interface ColorPickerProps
  extends
    ColorPickerCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Class names for the inner parts. */
  ui?: {
    area?: string;
    thumb?: string;
    hue?: string;
    fields?: string;
    swatch?: string;
    hex?: string;
  };
}

/** The rainbow of the hue slider's track, red to red. */
const HUE_GRADIENT = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
  .map((hue) => `hsl(${hue} 100% 50%)`)
  .join(", ")})`;

const FALLBACK: HSV = { h: 217, s: 76, v: 96 };

/**
 * A colour (`"#rrggbb"`) picked three ways, in a group named by `label` ("Color"): a 2D slider
 * (ArrowLeft / ArrowRight the saturation, ArrowUp / ArrowDown the brightness, Shift for steps
 * of 10; or press and drag), a hue slider (0-360°) and a hex field (read on Enter or when left;
 * "#36c" works; anything else is marked invalid and the colour stays). Controlled through
 * `value` + `onValueChange`, or uncontrolled with `defaultValue`.
 */
export const ColorPicker = React.forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      value,
      defaultValue = "#3b82f6",
      onValueChange,
      label = "Color",
      disabled = false,
      name,
      className,
      style,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [hsv, setHsv] = React.useState<HSV>(() => hexToHsv(current) ?? FALLBACK);
    const [text, setText] = React.useState(current);
    const [textInvalid, setTextInvalid] = React.useState(false);
    // A colour from the parent (not the one this picker just made) resets the controls.
    const [seen, setSeen] = React.useState(current);
    if (seen !== current) {
      setSeen(current);
      if (hsvToHex(hsv) !== current.toLowerCase()) setHsv(hexToHsv(current) ?? hsv);
      setText(current);
      setTextInvalid(false);
    }
    const hex = hsvToHex(hsv);

    function change(next: HSV): void {
      setHsv(next);
      const nextHex = hsvToHex(next);
      setText(nextHex);
      setTextInvalid(false);
      if (nextHex !== current) setCurrent(nextHex);
    }

    const machine = useMachine(
      (element: HTMLDivElement, options) => createColorArea({ element, ...options }),
      {
        value: { s: hsv.s, v: hsv.v },
        disabled,
        onChange: (next: ColorAreaValue) => change({ ...hsv, ...next }),
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setDisabled(disabled);
      instance.setValue({ s: hsv.s, v: hsv.v });
    });

    function commitText(): void {
      const rgb = parseHex(text);
      if (!rgb) {
        setTextInvalid(true);
        return;
      }
      const normalized = toHex(rgb);
      setText(normalized);
      setTextInvalid(false);
      if (normalized !== hex) change(hexToHsv(normalized)!);
    }

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => assignRef(ref, element),
      [ref],
    );

    return (
      <div
        ref={composedRef}
        role="group"
        aria-label={label}
        className={cn("mild-color-picker", className)}
        data-disabled={disabled ? "" : undefined}
        style={
          {
            "--mild-color-picker-hue": `hsl(${Math.round(hsv.h)} 100% 50%)`,
            "--mild-color-picker-hue-gradient": HUE_GRADIENT,
            "--mild-color-picker-color": hex,
            ...style,
          } as React.CSSProperties
        }
        {...rest}
      >
        <div
          ref={machine.ref}
          // The primitive keeps these up to date; rendered too for the server markup.
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-roledescription="2D slider"
          aria-label="Saturation and brightness"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s)}
          aria-valuetext={`Saturation ${Math.round(hsv.s)}%, Brightness ${Math.round(hsv.v)}%`}
          aria-disabled={disabled || undefined}
          className={cn("mild-color-picker__area", ui?.area)}
        >
          <span
            aria-hidden="true"
            className={cn("mild-color-picker__thumb", ui?.thumb)}
            style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%` }}
          />
        </div>
        <Slider
          aria-label="Hue"
          min={0}
          max={360}
          value={Math.round(hsv.h)}
          onValueChange={(hue) => change({ ...hsv, h: hue })}
          getValueText={(hue) => `${hue} degrees`}
          disabled={disabled}
          size="sm"
          className={cn("mild-color-picker__hue", ui?.hue)}
        />
        <div className={cn("mild-color-picker__fields", ui?.fields)}>
          <span aria-hidden="true" className={cn("mild-color-picker__swatch", ui?.swatch)} />
          <input
            type="text"
            aria-label="Hex color"
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            value={text}
            disabled={disabled}
            aria-invalid={textInvalid || undefined}
            className={cn("mild-color-picker__hex", ui?.hex)}
            onChange={(event) => setText(event.target.value)}
            onBlur={commitText}
            onKeyDown={(event) => {
              if (event.key === "Enter") commitText();
            }}
          />
        </div>
        {name !== undefined && <input type="hidden" name={name} value={hex} />}
      </div>
    );
  },
);
ColorPicker.displayName = "ColorPicker";
