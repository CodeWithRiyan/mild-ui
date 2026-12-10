<!-- packages/vue/src/components/Portal/Portal.vue -->
<script lang="ts">
import { Teleport, defineComponent, h, onMounted, ref, type PropType } from "vue";
import type { PortalProps } from "../../types/portal";

/**
 * Moves its content to another part of the document (`body` by default) with `<Teleport>`,
 * keeping it in the Vue tree (provide/inject, events). A teleport's target only exists in the
 * browser, so it waits until mounted: the server renders nothing and the content appears after
 * hydration, with no mismatch. `disabled` renders the content in place, on the server too.
 *
 * A render function rather than a template: the three outcomes (in place, nothing yet, the
 * teleport) read more plainly as code.
 */
export default defineComponent({
  name: "Portal",
  props: {
    to: { type: [String, Object] as PropType<NonNullable<PortalProps["to"]>>, default: "body" },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const mounted = ref(false);
    onMounted(() => {
      mounted.value = true;
    });
    return () => {
      if (props.disabled) return slots.default?.();
      if (!mounted.value) return null;
      return h(Teleport, { to: props.to }, slots.default?.() ?? []);
    };
  },
});
</script>
