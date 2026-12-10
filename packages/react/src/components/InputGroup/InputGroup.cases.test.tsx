// InputGroup/InputGroup.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { inputGroupCases } from "@mild-ui/test-cases/input-group";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(inputGroupCases, rendererFor(inputGroupCases));
