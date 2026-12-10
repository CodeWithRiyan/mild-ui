// Breadcrumb/Breadcrumb.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { breadcrumbCases } from "@mild-ui/test-cases/breadcrumb";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(breadcrumbCases, rendererFor(breadcrumbCases));
