// Dialog/Dialog.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { dialogCases } from "@mild-ui/test-cases/dialog";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dialogCases, rendererFor(dialogCases));
