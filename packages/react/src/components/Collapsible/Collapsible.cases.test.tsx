// Collapsible/Collapsible.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { collapsibleCases } from "@mild-ui/test-cases/collapsible";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(collapsibleCases, rendererFor(collapsibleCases));
