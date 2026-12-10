// MultiSelect/MultiSelect.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { multiSelectCases } from "@mild-ui/test-cases/multi-select";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(multiSelectCases, rendererFor(multiSelectCases));
