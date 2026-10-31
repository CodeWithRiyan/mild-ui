import * as React from "react";
import { timePickerCases } from "@mild-ui/test-cases/time-picker";
import { runComponentCases } from "../../test-utils/run-cases";
import { TimePicker } from "./TimePicker";
import type { TimePickerProps } from "../../types";

runComponentCases(timePickerCases, (c) => <TimePicker {...(c.props as TimePickerProps)} />);
