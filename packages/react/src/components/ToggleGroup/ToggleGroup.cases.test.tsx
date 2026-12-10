// ToggleGroup/ToggleGroup.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { toggleGroupCases } from "@mild-ui/test-cases/toggle-group";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(toggleGroupCases, rendererFor(toggleGroupCases));
