import * as React from "react";
import { pinInputCases } from "@mild-ui/test-cases/pin-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { PinInput } from "./PinInput";
import type { PinInputProps } from "../../types";

runComponentCases(pinInputCases, (c) => <PinInput {...(c.props as PinInputProps)} />);
