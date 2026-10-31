import * as React from "react";
import { rangeSliderCases } from "@mild-ui/test-cases/range-slider";
import { runComponentCases } from "../../test-utils/run-cases";
import { RangeSlider } from "./RangeSlider";
import type { RangeSliderProps } from "../../types";

runComponentCases(rangeSliderCases, (c) => <RangeSlider {...(c.props as RangeSliderProps)} />);
