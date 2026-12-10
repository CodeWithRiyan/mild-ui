// Kbd/Kbd.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { kbdCases } from "@mild-ui/test-cases/kbd";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(kbdCases, rendererFor(kbdCases));
