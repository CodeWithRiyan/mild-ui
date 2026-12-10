// ButtonGroup/ButtonGroup.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { buttonGroupCases } from "@mild-ui/test-cases/button-group";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(buttonGroupCases, rendererFor(buttonGroupCases));
