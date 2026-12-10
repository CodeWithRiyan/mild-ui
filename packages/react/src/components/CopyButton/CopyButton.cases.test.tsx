// CopyButton/CopyButton.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { copyButtonCases } from "@mild-ui/test-cases/copy-button";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(copyButtonCases, rendererFor(copyButtonCases));
