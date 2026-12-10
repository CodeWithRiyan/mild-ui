// Drawer/Drawer.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { drawerCases } from "@mild-ui/test-cases/drawer";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(drawerCases, rendererFor(drawerCases));
