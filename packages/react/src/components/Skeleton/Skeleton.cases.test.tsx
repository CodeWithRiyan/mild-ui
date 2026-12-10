// Skeleton/Skeleton.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { skeletonCases } from "@mild-ui/test-cases/skeleton";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(skeletonCases, rendererFor(skeletonCases));
