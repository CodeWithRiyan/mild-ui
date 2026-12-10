// AspectRatio/AspectRatio.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { aspectRatioCases } from "@mild-ui/test-cases/aspect-ratio";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(aspectRatioCases, rendererFor(aspectRatioCases));
