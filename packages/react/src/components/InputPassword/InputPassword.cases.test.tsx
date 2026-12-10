// InputPassword/InputPassword.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { inputPasswordCases } from "@mild-ui/test-cases/input-password";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(inputPasswordCases, rendererFor(inputPasswordCases));
