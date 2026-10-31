import * as React from "react";
import { dateRangePickerCases } from "@mild-ui/test-cases/date-range-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { DateRangePicker } from "./DateRangePicker";
import type { DateRangePickerProps } from "../../types";

// Open cases put a 42-button month grid through axe; give the whole run room on a loaded machine.
const AXE_TIMEOUT_MS = 60_000;

runComponentCases(
  dateRangePickerCases,
  (c) => <DateRangePicker {...(c.props as DateRangePickerProps)} />,
  { axeTimeout: AXE_TIMEOUT_MS },
);
