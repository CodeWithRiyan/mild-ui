<!-- packages/vue/src/components/Popover/PopoverTrigger.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, type ComponentPublicInstance } from "vue";
import { elementOf, onlyChild } from "../../utils/only-child";
import { usePopoverContext } from "./context";

/**
 * Makes its single child (a `Button`, a `button`) the popover's trigger: `aria-haspopup`,
 * `aria-expanded`, `aria-controls`. Renders no element of its own.
 */
export default defineComponent({
  name: "PopoverTrigger",
  setup(_props, { slots }) {
    const context = usePopoverContext("PopoverTrigger");
    const setTrigger = (value: Element | ComponentPublicInstance | null) => {
      context.trigger.value = elementOf(value);
    };
    return () =>
      cloneVNode(
        onlyChild(slots.default?.() ?? [], "PopoverTrigger"),
        {
          ref: setTrigger,
          id: context.triggerId,
          "aria-haspopup": "dialog",
          "aria-expanded": String(context.open.value),
          "aria-controls": context.contentId,
        },
        true,
      );
  },
});
</script>
