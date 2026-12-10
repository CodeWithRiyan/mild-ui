// Avatar/Avatar.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { avatarCases } from "@mild-ui/test-cases/avatar";
import { avatarGroupCases } from "@mild-ui/test-cases/avatar-group";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(avatarCases, rendererFor(avatarCases));
runComponentCases(avatarGroupCases, rendererFor(avatarGroupCases));
