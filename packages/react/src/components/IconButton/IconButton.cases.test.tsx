// IconButton/IconButton.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { iconButtonCases } from "@mild-ui/test-cases/icon-button";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(iconButtonCases, rendererFor(iconButtonCases));
