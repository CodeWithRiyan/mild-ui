// DatePicker/DatePicker.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { datePickerCases } from "@mild-ui/test-cases/date-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(datePickerCases, rendererFor(datePickerCases));
