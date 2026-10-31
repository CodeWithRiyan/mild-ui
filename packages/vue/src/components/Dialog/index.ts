import DialogRoot from "./Dialog.vue";
import DialogContent from "./DialogContent.vue";
import DialogHeader from "./DialogHeader.vue";
import DialogTitle from "./DialogTitle.vue";
import DialogDescription from "./DialogDescription.vue";
import DialogBody from "./DialogBody.vue";
import DialogFooter from "./DialogFooter.vue";
import DialogCloseButton from "./DialogCloseButton.vue";

export {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogCloseButton,
};

/**
 * Modal dialog root with its parts as properties: `Dialog.Content`, `Dialog.Header`,
 * `Dialog.Title`, `Dialog.Description`, `Dialog.Body`, `Dialog.Footer` and `Dialog.CloseButton`.
 * The flat names (`DialogContent`, ...) stay exported and are the same components.
 */
export const Dialog = /* @__PURE__ */ Object.assign(DialogRoot, {
  Content: DialogContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Body: DialogBody,
  Footer: DialogFooter,
  CloseButton: DialogCloseButton,
});
export { useDialogContext } from "./context";
export type { DialogContextValue } from "./context";
export type {
  DialogProps,
  DialogCoreProps,
  DialogSize,
  DialogRole,
  DialogHeaderProps,
  DialogBodyProps,
  DialogFooterProps,
  FocusTarget,
} from "../../types/dialog";
