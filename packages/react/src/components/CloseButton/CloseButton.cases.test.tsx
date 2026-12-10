// CloseButton/CloseButton.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { closeButtonCases } from "@mild-ui/test-cases/close-button";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(closeButtonCases, rendererFor(closeButtonCases));
