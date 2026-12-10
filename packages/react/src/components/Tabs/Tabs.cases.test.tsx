// Tabs/Tabs.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { tabsCases } from "@mild-ui/test-cases/tabs";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(tabsCases, rendererFor(tabsCases));
