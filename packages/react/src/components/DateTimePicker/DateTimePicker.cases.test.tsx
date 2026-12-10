// DateTimePicker/DateTimePicker.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { dateTimePickerCases } from "@mild-ui/test-cases/date-time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(dateTimePickerCases, rendererFor(dateTimePickerCases));
