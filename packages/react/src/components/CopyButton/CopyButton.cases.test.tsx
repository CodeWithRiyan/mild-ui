import * as React from "react";
import { copyButtonCases } from "@mild-ui/test-cases/copy-button";
import { runComponentCases } from "../../test-utils/run-cases";
import { CopyButton, type CopyButtonProps } from "./CopyButton";

runComponentCases(copyButtonCases, (c) => (
  <CopyButton value="npm i mild-ui" {...(c.props as Partial<CopyButtonProps>)}>
    {c.children}
  </CopyButton>
));
