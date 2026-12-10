// Combobox/Combobox.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { comboboxCases } from "@mild-ui/test-cases/combobox";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(comboboxCases, rendererFor(comboboxCases));
