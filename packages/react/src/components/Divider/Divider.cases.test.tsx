// Divider/Divider.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { dividerCases } from "@mild-ui/test-cases/divider";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dividerCases, rendererFor(dividerCases));
