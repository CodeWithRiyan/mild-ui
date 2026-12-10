// Toggle/Toggle.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { toggleCases } from "@mild-ui/test-cases/toggle";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(toggleCases, rendererFor(toggleCases));
