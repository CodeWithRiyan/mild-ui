import * as React from "react";
import { portalCases } from "@mild-ui/test-cases/portal";
import { runComponentCases } from "../../test-utils/run-cases";
import { Portal, type PortalProps } from "./Portal";

runComponentCases(portalCases, (c) => (
  <Portal {...(c.props as PortalProps)}>
    <span className="portal-child">{c.children}</span>
  </Portal>
));
