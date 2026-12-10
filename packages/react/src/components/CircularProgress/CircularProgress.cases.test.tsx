// CircularProgress/CircularProgress.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { circularProgressCases } from "@mild-ui/test-cases/circular-progress";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(circularProgressCases, rendererFor(circularProgressCases));
