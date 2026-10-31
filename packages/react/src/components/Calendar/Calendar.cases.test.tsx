import * as React from "react";
import { calendarCases } from "@mild-ui/test-cases/calendar";
import { runComponentCases } from "../../test-utils/run-cases";
import { Calendar } from "./Calendar";
import type { CalendarProps } from "../../types";

// Axe walks a 42-button month grid per case; give the whole run room on a loaded machine.
const AXE_TIMEOUT_MS = 60_000;

runComponentCases(calendarCases, (c) => <Calendar {...(c.props as CalendarProps)} />, {
  axeTimeout: AXE_TIMEOUT_MS,
});
