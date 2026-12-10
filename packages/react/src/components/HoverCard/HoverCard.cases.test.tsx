// HoverCard/HoverCard.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { hoverCardCases } from "@mild-ui/test-cases/hover-card";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(hoverCardCases, rendererFor(hoverCardCases));
