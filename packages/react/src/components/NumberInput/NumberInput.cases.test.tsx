// NumberInput/NumberInput.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { numberInputCases } from "@mild-ui/test-cases/number-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(numberInputCases, rendererFor(numberInputCases));
