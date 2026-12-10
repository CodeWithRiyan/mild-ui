<!-- packages/vue/src/components/Menu/MenuTrigger.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, type ComponentPublicInstance } from "vue";
import { elementOf, onlyChild } from "../../utils/only-child";
import { useMenuContext } from "./context";

/**
 * Makes its single child (a `Button`) the menu button: `aria-haspopup="menu"`, `aria-expanded`,
 * `aria-controls`. Renders no element of its own.
 */
export default defineComponent({
  name: "MenuTrigger",
  setup(_props, { slots }) {
    const context = useMenuContext("MenuTrigger");
    const setTrigger = (value: Element | ComponentPublicInstance | null) => {
      context.trigger.value = elementOf(value);
    };
    return () =>
      cloneVNode(
        onlyChild(slots.default?.() ?? [], "MenuTrigger"),
        {
          ref: setTrigger,
          id: context.triggerId,
          "aria-haspopup": "menu",
          "aria-expanded": String(context.open.value),
          "aria-controls": context.contentId,
        },
        true,
      );
  },
});
</script>
