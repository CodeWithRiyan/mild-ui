// DataTable/DataTable.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { dataTableCases } from "@mild-ui/test-cases/data-table";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dataTableCases, rendererFor(dataTableCases));
