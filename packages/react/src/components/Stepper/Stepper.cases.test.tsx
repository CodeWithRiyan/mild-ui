import * as React from "react";
import { stepperCases } from "@mild-ui/test-cases/stepper";
import { runComponentCases } from "../../test-utils/run-cases";
import { Stepper } from "./Stepper";
import type { StepperProps } from "../../types";

runComponentCases(stepperCases, (c) => <Stepper {...(c.props as unknown as StepperProps)} />);
