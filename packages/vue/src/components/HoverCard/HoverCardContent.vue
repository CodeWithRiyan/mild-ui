<!-- packages/vue/src/components/HoverCard/HoverCardContent.vue -->
<script setup lang="ts">
import { nextTick, ref, watchEffect } from "vue";
import { createHoverCard, type HoverCardInstance } from "@mild-ui/primitives/hover-card";
import { useMachine } from "../../composables/useMachine";
import Portal from "../Portal/Portal.vue";
import { useHoverCardContext } from "./context";
import type { HoverCardContentProps } from "../../types/overlay";

// The card, rendered in a `Portal` and kept mounted while closed (`hidden`).
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<HoverCardContentProps>(), { arrow: false });
const context = useHoverCardContext("HoverCardContent");
const element = ref<HTMLDivElement | null>(null);
const arrowElement = ref<HTMLSpanElement | null>(null);

function sync(instance: HoverCardInstance): void {
  instance.setOpen(context.open.value);
  instance.setPlacement(context.placement.value);
  instance.update();
}

const { instance } = useMachine(
  element,
  (el, options) =>
    createHoverCard({
      trigger: context.trigger.value ?? el,
      content: el,
      arrow: arrowElement.value,
      ...options,
    }),
  () => ({
    onOpenChange: (open: boolean) => {
      context.setOpen(open);
      void nextTick(() => instance.value && sync(instance.value));
    },
    openDelay: context.openDelay.value,
    closeDelay: context.closeDelay.value,
    placement: context.placement.value,
  }),
  undefined,
  () => [props.arrow, context.openDelay.value, context.closeDelay.value],
);
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });
</script>

<template>
  <Portal>
    <div
      ref="element"
      v-bind="$attrs"
      :hidden="!context.open.value"
      :data-state="context.open.value ? 'open' : 'closed'"
      class="mild-hover-card"
    >
      <span v-if="arrow" ref="arrowElement" class="mild-hover-card__arrow" aria-hidden="true" />
      <slot />
    </div>
  </Portal>
</template>
