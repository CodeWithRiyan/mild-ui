import * as React from "react";
import { colorPickerCases } from "@mild-ui/test-cases/color-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { ColorPicker, type ColorPickerProps } from "./ColorPicker";

runComponentCases(colorPickerCases, (c) => (
  <ColorPicker aria-label="Colour" {...(c.props as Partial<ColorPickerProps>)} />
));
