// Tooltip/Tooltip.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { tooltipCases } from "@mild-ui/test-cases/tooltip";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(tooltipCases, rendererFor(tooltipCases));
