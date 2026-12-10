// Textarea/Textarea.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { textareaCases } from "@mild-ui/test-cases/textarea";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(textareaCases, rendererFor(textareaCases));
