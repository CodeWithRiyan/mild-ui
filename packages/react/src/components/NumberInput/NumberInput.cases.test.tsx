import * as React from "react";
import { numberInputCases } from "@mild-ui/test-cases/number-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { NumberInput } from "./NumberInput";
import type { NumberInputProps } from "../../types";

runComponentCases(numberInputCases, (c) => <NumberInput {...(c.props as NumberInputProps)} />);
