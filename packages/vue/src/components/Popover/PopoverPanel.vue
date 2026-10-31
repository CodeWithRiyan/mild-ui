<!-- packages/vue/src/components/Popover/PopoverPanel.vue -->
<script setup lang="ts">
import { ref } from "vue";
import { createPopover } from "@mild-ui/primitives/popover";
import { cn } from "../../utils/cn";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useMachine } from "../../composables/useMachine";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";

// The popover panel: positioned against the trigger, on the overlay stack, with focus moved in
// on open and returned to the trigger on close. Rendered by `Popover` inside a `Portal`.
const props = defineProps<{
  id: string;
  size: FloatingSize;
  label?: string;
  placement: FloatingPlacement;
  offset: number;
  closeOnEscape: boolean;
  closeOnOutsidePress: boolean;
  getTrigger: () => HTMLElement | null;
}>();

const emit = defineEmits<{ (e: "close"): void }>();
const element = ref<HTMLDivElement | null>(null);

useMachine(
  element,
  (el, options) => {
    const trigger = options.getTrigger();
    const layer = createFloatingLayer(el, {
      getReference: options.getTrigger,
      placement: options.placement,
      offset: options.offset,
      closeOnEscape: options.closeOnEscape,
      closeOnOutsidePress: options.closeOnOutsidePress,
      closeOnFocusOutside: false,
      onDismiss: options.onClose,
    });
    const popover = trigger
      ? createPopover({ trigger, content: el, onOpenChange: options.onClose })
      : null;
    return {
      destroy() {
        popover?.destroy();
        layer.destroy();
      },
    };
  },
  () => ({
    getTrigger: props.getTrigger,
    onClose: () => emit("close"),
    placement: props.placement,
    offset: props.offset,
    closeOnEscape: props.closeOnEscape,
    closeOnOutsidePress: props.closeOnOutsidePress,
  }),
  undefined,
  () => [props.placement, props.offset, props.closeOnEscape, props.closeOnOutsidePress],
);
</script>

<template>
  <div
    :id="id"
    ref="element"
    :aria-label="label"
    data-state="open"
    :class="cn('mild-popover', `mild-popover--${size}`)"
  >
    <slot />
  </div>
</template>
