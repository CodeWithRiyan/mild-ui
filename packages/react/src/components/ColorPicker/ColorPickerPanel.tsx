import * as React from "react";
import { hsvToHex, normalizeHex, type Hsv } from "@mild-ui/primitives/color";
import type { ColorPickerLabels } from "../../types";
import { cn } from "../../utils";
import { HUE_SPECTRUM } from "../../utils/color-picker";

export interface ColorPickerPanelProps {
  id: string;
  label: string;
  value: string;
  hsv: Hsv;
  swatches: readonly string[];
  labels: ColorPickerLabels;
  panelRef: React.RefCallback<HTMLDivElement>;
  onHsvChange: (hsv: Hsv) => void;
  onHexChange: (hex: string) => void;
}

interface ChannelProps {
  label: string;
  max: number;
  value: number;
  track: string;
  onChange: (value: number) => void;
}

function Channel({ label, max, value, track, onChange }: ChannelProps): React.ReactElement {
  return (
    <label className="mild-color-picker__channel">
      <span className="mild-color-picker__channel-label">{label}</span>
      <input
        type="range"
        className={cn("mild-color-picker__range", `mild-color-picker__range--${track}`)}
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

/** The popup of a `ColorPicker`: three sliders, a hex field and the preset swatches. */
export function ColorPickerPanel(props: ColorPickerPanelProps): React.ReactElement {
  const { id, label, value, hsv, swatches, labels, panelRef, onHsvChange, onHexChange } = props;
  const [draft, setDraft] = React.useState<string | null>(null);
  const typedHex = draft ?? value;
  const hueColor = hsvToHex({ h: hsv.h, s: 100, v: 100 });

  const handleHex = (text: string): void => {
    setDraft(text);
    const hex = normalizeHex(text);
    if (hex) onHexChange(hex);
  };

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label={label}
      className="mild-color-picker__panel"
      style={
        {
          "--mild-color-picker-hue": hueColor,
          "--mild-color-picker-spectrum": HUE_SPECTRUM,
        } as React.CSSProperties
      }
    >
      <div className="mild-color-picker__preview" style={{ backgroundColor: value }} />
      <Channel
        label={labels.hue}
        max={360}
        value={hsv.h}
        track="hue"
        onChange={(h) => onHsvChange({ ...hsv, h })}
      />
      <Channel
        label={labels.saturation}
        max={100}
        value={hsv.s}
        track="saturation"
        onChange={(s) => onHsvChange({ ...hsv, s })}
      />
      <Channel
        label={labels.brightness}
        max={100}
        value={hsv.v}
        track="brightness"
        onChange={(v) => onHsvChange({ ...hsv, v })}
      />
      <label className="mild-color-picker__channel">
        <span className="mild-color-picker__channel-label">{labels.hex}</span>
        <input
          type="text"
          className="mild-color-picker__hex"
          value={typedHex}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={normalizeHex(typedHex) ? undefined : true}
          onChange={(event) => handleHex(event.target.value)}
          onBlur={() => setDraft(null)}
        />
      </label>
      {swatches.length > 0 && (
        <div role="group" aria-label={labels.swatches} className="mild-color-picker__swatches">
          {swatches.map((swatch) => {
            const hex = normalizeHex(swatch);
            if (!hex) return null;
            return (
              <button
                key={hex}
                type="button"
                className="mild-color-picker__swatch-button"
                style={{ backgroundColor: hex }}
                aria-label={hex}
                aria-pressed={hex === value}
                onClick={() => {
                  setDraft(null);
                  onHexChange(hex);
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
