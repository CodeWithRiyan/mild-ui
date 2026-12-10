// ScrollArea/ScrollArea.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { scrollAreaCases } from "@mild-ui/test-cases/scroll-area";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(scrollAreaCases, rendererFor(scrollAreaCases));
