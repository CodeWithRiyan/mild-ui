// Rating/Rating.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { ratingCases } from "@mild-ui/test-cases/rating";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(ratingCases, rendererFor(ratingCases));
