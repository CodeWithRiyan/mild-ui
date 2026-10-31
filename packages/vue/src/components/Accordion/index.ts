import AccordionRoot from "./Accordion.vue";
import AccordionItem from "./AccordionItem.vue";
import AccordionTrigger from "./AccordionTrigger.vue";
import AccordionContent from "./AccordionContent.vue";

export { AccordionItem, AccordionTrigger, AccordionContent };

/**
 * Accordion root with its parts as properties: `Accordion.Item`, `Accordion.Trigger` and
 * `Accordion.Content`. The flat names (`AccordionItem`, ...) stay exported and are the same
 * components.
 */
export const Accordion = /* @__PURE__ */ Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
});
export { useAccordionContext, useAccordionItemContext } from "./context";
export type { AccordionContextValue, AccordionItemContextValue } from "./context";
export type {
  AccordionProps,
  AccordionItemProps,
  AccordionTriggerProps,
  AccordionContentProps,
  AccordionVariant,
  AccordionSize,
  AccordionHeadingLevel,
  AccordionType,
} from "../../types/disclosure";
