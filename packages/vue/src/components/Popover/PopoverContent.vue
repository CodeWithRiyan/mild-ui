<!-- packages/vue/src/components/Popover/PopoverContent.vue -->
<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, watchEffect } from "vue";
import { createPopover, type PopoverInstance } from "@mild-ui/primitives/popover";
import { useMachine } from "../../composables/useMachine";
import Portal from "../Portal/Portal.vue";
import { usePopoverContext } from "./context";
import type { PopoverContentProps } from "../../types/overlay";

// The panel, rendered in a `Portal` (nothing on the server) and kept mounted while closed
// (`hidden`), so the trigger's `aria-controls` always points at it in the browser. Named by the
// trigger unless it has an `aria-label` or `aria-labelledby` of its own.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<PopoverContentProps>(), {
  arrow: false,
  initialFocus: undefined,
});
const attrs = useAttrs();
// Every attribute but `id`: the content's id is the one the trigger's aria-controls names.
const forwarded = computed(() => {
  const { id: _id, ...rest } = attrs;
  return rest;
});
const context = usePopoverContext("PopoverContent");
const element = ref<HTMLDivElement | null>(null);
const arrowElement = ref<HTMLSpanElement | null>(null);

function sync(instance: PopoverInstance): void {
  instance.setOpen(context.open.value);
  instance.setPlacement(context.placement.value);
  instance.update();
}

const { instance } = useMachine(
  element,
  (el, options) =>
    createPopover({
      trigger: context.trigger.value ?? el,
      content: el,
      arrow: arrowElement.value,
      ...options,
    }),
  () => ({
    onOpenChange: (open: boolean) => {
      context.setOpen(open);
      // A parent that ignores `update:open` re-renders nothing: sync back on the next tick.
      void nextTick(() => instance.value && sync(instance.value));
    },
    placement: context.placement.value,
    trapFocus: context.trapFocus.value,
    closeOnEscape: context.closeOnEscape.value,
    closeOnOutsideClick: context.closeOnOutsideClick.value,
    initialFocus: () =>
      typeof props.initialFocus === "function" ? props.initialFocus() : props.initialFocus,
  }),
  undefined,
  () => [
    props.arrow,
    context.trapFocus.value,
    context.closeOnEscape.value,
    context.closeOnOutsideClick.value,
  ],
);
// After every change of the open state or the placement (and once the panel is visible), the
// primitive follows it: it places the panel and moves focus in. Not synced from inside the
// primitive's own callback, where a `v-model` parent's new value has not arrived yet.
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });

const named = computed(
  () => attrs["aria-label"] !== undefined || attrs["aria-labelledby"] !== undefined,
);
</script>

<template>
  <Portal>
    <div
      :id="context.contentId"
      ref="element"
      v-bind="forwarded"
      role="dialog"
      tabindex="-1"
      :aria-labelledby="
        named ? ($attrs['aria-labelledby'] as string | undefined) : context.triggerId
      "
      :hidden="!context.open.value"
      :data-state="context.open.value ? 'open' : 'closed'"
      class="mild-popover"
    >
      <span v-if="arrow" ref="arrowElement" class="mild-popover__arrow" aria-hidden="true" />
      <slot />
    </div>
  </Portal>
</template>
