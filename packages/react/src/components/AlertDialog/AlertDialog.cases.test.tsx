// AlertDialog/AlertDialog.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { alertDialogCases } from "@mild-ui/test-cases/alert-dialog";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(alertDialogCases, rendererFor(alertDialogCases));
