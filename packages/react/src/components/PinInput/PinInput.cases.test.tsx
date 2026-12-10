// PinInput/PinInput.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { pinInputCases } from "@mild-ui/test-cases/pin-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(pinInputCases, rendererFor(pinInputCases));
