import * as React from "react";
import { menuCases } from "@mild-ui/test-cases/menu";
import { runComponentCases } from "../../test-utils/run-cases";
import { Menu, MenuItem, type MenuProps } from ".";

runComponentCases(menuCases, (c) => (
  <Menu
    {...(c.props as Omit<MenuProps, "trigger">)}
    trigger={<button type="button">Actions</button>}
  >
    <MenuItem>Cut</MenuItem>
    <MenuItem disabled>Copy</MenuItem>
    <MenuItem variant="danger">Delete</MenuItem>
  </Menu>
));
