<!-- packages/vue/src/components/Portal/Portal.vue -->
<script lang="ts">
import { defineComponent, h, onMounted, ref, Teleport, type Component, type PropType } from "vue";
import { resolvePortalContainer } from "@mild-ui/primitives/portal";
import type { PortalContainer } from "../../types/portal";

// Renders its children into another part of the document (the body by default) so an overlay
// escapes clipping and stacking contexts. The mount target comes from
// `@mild-ui/primitives/portal`, the same module Popover and Menu overlays stack on.
// A render function rather than a template: the server render has nothing to run here, because a
// teleport cannot be server-rendered; the portal mounts once the page is hydrated.
export default defineComponent({
  name: "Portal",
  props: {
    /** Mount target. A selector that matches nothing falls back to `document.body`. */
    container: { type: [Object, String] as PropType<PortalContainer>, default: null },
    /** Render the children in place instead of in the container. */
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
      return h(
        Teleport as unknown as Component,
        { to: resolvePortalContainer(props.container) },
        slots.default?.(),
      );
    };
  },
});
</script>
