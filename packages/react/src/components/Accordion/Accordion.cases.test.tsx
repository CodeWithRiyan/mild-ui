// Accordion/Accordion.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { accordionCases } from "@mild-ui/test-cases/accordion";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(accordionCases, rendererFor(accordionCases));
