<!-- packages/vue/src/components/HoverCard/HoverCardTrigger.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, type ComponentPublicInstance } from "vue";
import { elementOf, onlyChild } from "../../utils/only-child";
import { useHoverCardContext } from "./context";

/**
 * Makes its single child (usually a link) the card's trigger. It adds no attributes: the card
 * is supplementary. Renders no element of its own.
 */
export default defineComponent({
  name: "HoverCardTrigger",
  setup(_props, { slots }) {
    const context = useHoverCardContext("HoverCardTrigger");
    const setTrigger = (value: Element | ComponentPublicInstance | null) => {
      context.trigger.value = elementOf(value);
    };
    return () =>
      cloneVNode(onlyChild(slots.default?.() ?? [], "HoverCardTrigger"), { ref: setTrigger }, true);
  },
});
</script>
