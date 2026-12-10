// SegmentedControl/SegmentedControl.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { segmentedControlCases } from "@mild-ui/test-cases/segmented-control";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(segmentedControlCases, rendererFor(segmentedControlCases));
