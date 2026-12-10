// TimePicker/TimePicker.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { timePickerCases } from "@mild-ui/test-cases/time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(timePickerCases, rendererFor(timePickerCases));
