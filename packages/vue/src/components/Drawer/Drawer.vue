<!-- packages/vue/src/components/Drawer/Drawer.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { cn } from "../../utils/cn";
import Dialog from "../Dialog/Dialog.vue";
import { provideDrawer } from "./context";
import type { DrawerProps } from "../../types/drawer";

// Drawer root: a modal dialog attached to one edge of the viewport. Controlled through
// `v-model:open`. Focus trap, Escape, scroll lock and focus return come from the Dialog it is
// built on (`@mild-ui/primitives/dialog`); the Drawer adds the side and the slide-in geometry.
const props = withDefaults(defineProps<DrawerProps>(), {
  side: "right",
  size: "md",
  closeOnOverlayClick: undefined,
  closeOnEscape: true,
  initialFocus: undefined,
  finalFocus: undefined,
  blurOverlay: false,
  container: null,
});

const emit = defineEmits<{
  /** `v-model:open`: the user asked to close it (Escape, the overlay, a close button). */
  (e: "update:open", open: boolean): void;
}>();

provideDrawer({
  side: computed(() => props.side),
  size: computed(() => props.size),
});

const overlayClass = computed(() =>
  cn("mild-drawer-overlay", `mild-drawer-overlay--${props.side}`),
);
</script>

<template>
  <!-- The drawer's own size is its width or height; the dialog's max-width must not cap it. -->
  <Dialog
    :open="open"
    size="full"
    :close-on-overlay-click="closeOnOverlayClick"
    :close-on-escape="closeOnEscape"
    :initial-focus="initialFocus"
    :final-focus="finalFocus"
    :blur-overlay="blurOverlay"
    :container="container"
    :class="overlayClass"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </Dialog>
</template>
