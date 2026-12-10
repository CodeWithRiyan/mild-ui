// RangeSlider/RangeSlider.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { rangeSliderCases } from "@mild-ui/test-cases/range-slider";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(rangeSliderCases, rendererFor(rangeSliderCases));
