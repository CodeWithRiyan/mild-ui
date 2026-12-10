<!-- packages/vue/src/components/HoverCard/HoverCard.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { useControllable } from "../../composables/useControllable";
import { provideHoverCard } from "./context";
import type { HoverCardProps } from "../../types/overlay";

// A preview of what a link leads to, next to the link. Opens after `openDelay` (700 ms) of
// hover or at once on keyboard focus; closes `closeDelay` (300 ms) after the pointer leaves the
// link and the card, on blur, on Escape or on a click outside. `v-model:open`.
//
// A hover card is supplementary: touch and screen reader users may never see it, so it adds no
// ARIA relation to its trigger and must never hold the only copy of anything important.
// Behaviour from `@mild-ui/primitives/hover-card`, bound by `HoverCardContent`.
const props = withDefaults(defineProps<HoverCardProps>(), {
  open: undefined,
  defaultOpen: false,
  openDelay: 700,
  closeDelay: 300,
  placement: "bottom",
});

const emit = defineEmits<{
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

const state = useControllable(
  () => props.open,
  props.defaultOpen,
  (next) => emit("update:open", next),
);

provideHoverCard({
  open: state.value,
  setOpen: state.set,
  trigger: ref(null),
  openDelay: computed(() => props.openDelay),
  closeDelay: computed(() => props.closeDelay),
  placement: computed(() => props.placement),
});
</script>

<template>
  <slot />
</template>
