// DateRangePicker/DateRangePicker.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { dateRangePickerCases } from "@mild-ui/test-cases/date-range-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dateRangePickerCases, rendererFor(dateRangePickerCases));
