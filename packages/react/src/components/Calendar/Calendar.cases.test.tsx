// Calendar/Calendar.cases.test.tsx: the shared cases of @mild-ui/test-cases, rendered as
// test-utils/case-renderers.tsx describes.
import { calendarCases } from "@mild-ui/test-cases/calendar";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(calendarCases, rendererFor(calendarCases));
