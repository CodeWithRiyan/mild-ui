<!-- packages/vue/src/components/Popover/PopoverClose.vue -->
<script lang="ts">
import { cloneVNode, defineComponent } from "vue";
import { onlyChild } from "../../utils/only-child";
import { usePopoverContext } from "./context";

/** Makes its single child (a `Button`) close the popover when clicked. */
export default defineComponent({
  name: "PopoverClose",
  setup(_props, { slots }) {
    const context = usePopoverContext("PopoverClose");
    return () =>
      cloneVNode(
        onlyChild(slots.default?.() ?? [], "PopoverClose"),
        { onClick: () => context.setOpen(false) },
        true,
      );
  },
});
</script>
