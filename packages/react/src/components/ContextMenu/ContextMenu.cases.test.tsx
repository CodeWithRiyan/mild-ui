import * as React from "react";
import { contextMenuCases } from "@mild-ui/test-cases/context-menu";
import { runComponentCases } from "../../test-utils/run-cases";
import { MenuItem } from "../Menu";
import { ContextMenu, type ContextMenuProps } from "./ContextMenu";

runComponentCases(contextMenuCases, (c) => (
  <ContextMenu
    {...(c.props as Omit<ContextMenuProps, "trigger">)}
    trigger={<div data-testid="region">Canvas</div>}
  >
    <MenuItem>Cut</MenuItem>
    <MenuItem>Paste</MenuItem>
  </ContextMenu>
));
