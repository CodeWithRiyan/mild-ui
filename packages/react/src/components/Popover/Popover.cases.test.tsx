import * as React from "react";
import { popoverCases } from "@mild-ui/test-cases/popover";
import { runComponentCases } from "../../test-utils/run-cases";
import { Popover, type PopoverProps } from "./Popover";

runComponentCases(popoverCases, (c) => (
  <Popover
    {...(c.props as Omit<PopoverProps, "trigger">)}
    trigger={<button type="button">Open</button>}
  >
    <p>Panel body</p>
  </Popover>
));
