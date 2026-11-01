import * as React from "react";
import { drawerCases } from "@mild-ui/test-cases/drawer";
import { runComponentCases } from "../../test-utils/run-cases";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  type DrawerProps,
} from "./Drawer";

runComponentCases(drawerCases, (c) => (
  <Drawer {...(c.props as unknown as DrawerProps)}>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Filters</DrawerTitle>
      </DrawerHeader>
      <DrawerBody>Drawer body</DrawerBody>
    </DrawerContent>
  </Drawer>
));
