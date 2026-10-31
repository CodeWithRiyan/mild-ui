import * as React from "react";
import { sliderCases } from "@mild-ui/test-cases/slider";
import { runComponentCases } from "../../test-utils/run-cases";
import { Slider, type SliderProps } from "./Slider";

runComponentCases(sliderCases, (c) => <Slider {...(c.props as SliderProps)} />);
