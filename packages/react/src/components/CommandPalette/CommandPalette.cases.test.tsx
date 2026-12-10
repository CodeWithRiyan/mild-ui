// CommandPalette/CommandPalette.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { commandPaletteCases } from "@mild-ui/test-cases/command-palette";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(commandPaletteCases, rendererFor(commandPaletteCases));
