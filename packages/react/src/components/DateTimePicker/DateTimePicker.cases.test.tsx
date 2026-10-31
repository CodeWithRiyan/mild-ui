import * as React from "react";
import { dateTimePickerCases } from "@mild-ui/test-cases/date-time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { DateTimePicker } from "./DateTimePicker";
import type { DateTimePickerProps } from "../../types";

// Open cases put a 42-button month grid through axe; give the whole run room on a loaded machine.
const AXE_TIMEOUT_MS = 60_000;

runComponentCases(
  dateTimePickerCases,
  (c) => <DateTimePicker {...(c.props as DateTimePickerProps)} />,
  { axeTimeout: AXE_TIMEOUT_MS },
);
