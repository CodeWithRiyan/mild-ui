// ContextMenu/ContextMenu.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { contextMenuCases } from "@mild-ui/test-cases/context-menu";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(contextMenuCases, rendererFor(contextMenuCases));
