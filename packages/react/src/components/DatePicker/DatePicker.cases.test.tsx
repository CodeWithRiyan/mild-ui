import * as React from "react";
import { datePickerCases } from "@mild-ui/test-cases/date-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { DatePicker } from "./DatePicker";
import type { DatePickerProps } from "../../types";

// Open cases put a 42-button month grid through axe; give the whole run room on a loaded machine.
const AXE_TIMEOUT_MS = 60_000;

runComponentCases(datePickerCases, (c) => <DatePicker {...(c.props as DatePickerProps)} />, {
  axeTimeout: AXE_TIMEOUT_MS,
});
