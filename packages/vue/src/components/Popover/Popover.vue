<!-- packages/vue/src/components/Popover/Popover.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { useId } from "../../composables/useId";
import { useControllable } from "../../composables/useControllable";
import { providePopover } from "./context";
import type { PopoverProps } from "../../types/overlay";

// A panel that opens next to its trigger: a non-modal dialog (`role="dialog"`, named by the
// trigger). `v-model:open`, or uncontrolled with `defaultOpen`. Opening moves focus into it;
// Escape, a click outside or (unless `trapFocus`) focus leaving it closes it, and focus returns
// to the trigger. Behaviour from `@mild-ui/primitives/popover`, bound by `PopoverContent`.
const props = withDefaults(defineProps<PopoverProps>(), {
  open: undefined,
  defaultOpen: false,
  placement: "bottom",
  trapFocus: false,
  closeOnEscape: true,
  closeOnOutsideClick: true,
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
const id = useId();

providePopover({
  open: state.value,
  setOpen: state.set,
  trigger: ref(null),
  triggerId: `${id}-trigger`,
  contentId: `${id}-content`,
  placement: computed(() => props.placement),
  trapFocus: computed(() => props.trapFocus),
  closeOnEscape: computed(() => props.closeOnEscape),
  closeOnOutsideClick: computed(() => props.closeOnOutsideClick),
});
</script>

<template>
  <slot />
</template>
