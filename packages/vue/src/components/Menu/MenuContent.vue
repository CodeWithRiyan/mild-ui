<!-- packages/vue/src/components/Menu/MenuContent.vue -->
<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, watchEffect } from "vue";
import { createMenu, type MenuInstance } from "@mild-ui/primitives/menu";
import { useMachine } from "../../composables/useMachine";
import Portal from "../Portal/Portal.vue";
import { useMenuContext } from "./context";

// The menu (`role="menu"`), rendered in a `Portal` and kept mounted while closed (`hidden`).
// Named by the menu button unless it has an `aria-label` or `aria-labelledby`.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
// Every attribute but `id`: the content's id is the one the trigger's aria-controls names.
const forwarded = computed(() => {
  const { id: _id, ...rest } = attrs;
  return rest;
});
const context = useMenuContext("MenuContent");
const element = ref<HTMLDivElement | null>(null);

function sync(instance: MenuInstance): void {
  instance.setOpen(context.open.value);
  instance.setPlacement(context.placement.value);
  instance.update();
}

const { instance } = useMachine(
  element,
  (el, options) =>
    createMenu({
      menu: el,
      trigger: context.kind === "menu" ? context.trigger.value : null,
      contextTarget: context.kind === "context" ? context.area.value : null,
      ...options,
    }),
  () => ({
    onOpenChange: (open: boolean) => {
      context.setOpen(open);
      // A parent that ignores `update:open` re-renders nothing: sync back on the next tick.
      void nextTick(() => instance.value && sync(instance.value));
    },
    placement: context.placement.value,
    loop: context.loop.value,
  }),
  undefined,
  () => context.loop.value,
);
// Not synced from inside the primitive's own callback, where a `v-model` parent's new value has
// not arrived yet: after every change, once the DOM is patched.
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });

const labelledBy = computed(() =>
  attrs["aria-label"] !== undefined ||
  attrs["aria-labelledby"] !== undefined ||
  context.kind === "context"
    ? (attrs["aria-labelledby"] as string | undefined)
    : context.triggerId,
);
</script>

<template>
  <Portal>
    <div
      :id="context.contentId"
      ref="element"
      v-bind="forwarded"
      role="menu"
      tabindex="-1"
      :aria-labelledby="labelledBy"
      :hidden="!context.open.value"
      :data-state="context.open.value ? 'open' : 'closed'"
      :class="['mild-menu', context.kind === 'context' && 'mild-context-menu']"
    >
      <slot />
    </div>
  </Portal>
</template>
