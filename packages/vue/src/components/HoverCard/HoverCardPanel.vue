<!-- packages/vue/src/components/HoverCard/HoverCardPanel.vue -->
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { cn } from "../../utils/cn";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useMachine } from "../../composables/useMachine";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";

// The hover card: positioned against the trigger and on the overlay stack (Escape and outside
// presses close it). Hover and focus timing is the trigger's job, see `HoverCard`.
const props = defineProps<{
  id: string;
  size: FloatingSize;
  label?: string;
  placement: FloatingPlacement;
  offset: number;
  getTrigger: () => HTMLElement | null;
  onContent: (element: HTMLElement | null) => void;
}>();

const emit = defineEmits<{ (e: "close"): void }>();
const element = ref<HTMLDivElement | null>(null);

useMachine(
  element,
  (el, options) =>
    createFloatingLayer(el, {
      getReference: options.getTrigger,
      placement: options.placement,
      offset: options.offset,
      closeOnEscape: true,
      closeOnOutsidePress: true,
      closeOnFocusOutside: false,
      onDismiss: options.onClose,
    }),
  () => ({
    getTrigger: props.getTrigger,
    onClose: () => emit("close"),
    placement: props.placement,
    offset: props.offset,
  }),
  undefined,
  () => [props.placement, props.offset],
);

// Hovering the card keeps it open: hand the element to the trigger's hover intent.
watch(element, (value) => props.onContent(value), { flush: "post", immediate: true });
onBeforeUnmount(() => props.onContent(null));
</script>

<template>
  <div
    :id="id"
    ref="element"
    :aria-label="label"
    data-state="open"
    :class="cn('mild-hover-card', `mild-hover-card--${size}`)"
  >
    <slot />
  </div>
</template>
