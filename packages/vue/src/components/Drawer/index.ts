import DrawerRoot from "./Drawer.vue";
import DrawerContent from "./DrawerContent.vue";
import {
  DialogBody as DrawerBody,
  DialogCloseButton as DrawerCloseButton,
  DialogDescription as DrawerDescription,
  DialogFooter as DrawerFooter,
  DialogHeader as DrawerHeader,
  DialogTitle as DrawerTitle,
} from "../Dialog";

export {
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
  DrawerCloseButton,
};

/**
 * Drawer root with its parts as properties: `Drawer.Content`, `Drawer.Header`, `Drawer.Title`,
 * `Drawer.Description`, `Drawer.Body`, `Drawer.Footer` and `Drawer.CloseButton`. The flat names
 * (`DrawerContent`, ...) stay exported and are the same components.
 */
export const Drawer = /* @__PURE__ */ Object.assign(DrawerRoot, {
  Content: DrawerContent,
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Body: DrawerBody,
  Footer: DrawerFooter,
  CloseButton: DrawerCloseButton,
});
export type { DrawerProps, DrawerSide, DrawerSize } from "../../types/drawer";
