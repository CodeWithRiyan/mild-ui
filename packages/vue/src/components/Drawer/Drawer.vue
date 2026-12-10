<!-- packages/vue/src/components/Drawer/Drawer.vue -->
<script setup lang="ts">
import { computed } from "vue";
import Dialog from "../Dialog/Dialog.vue";
import { provideDrawer } from "./context";
import type { DrawerProps } from "../../types/composite";

// A panel on the `side` of the screen (right by default), over an overlay: a modal
// `role="dialog"` named by its `DialogTitle` (`v-model:open`). It is a Dialog (focus trap,
// Escape, the overlay click, focus back to the trigger, scroll lock, from
// `@mild-ui/primitives/dialog` on the shared overlay stack): compose it with `DrawerContent` and
// the Dialog parts. Attributes (class, style) go on the overlay.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<DrawerProps>(), {
  side: "right",
  size: "md",
  closeOnOverlayClick: true,
  closeOnEscape: true,
  initialFocus: undefined,
  finalFocus: undefined,
  blurOverlay: false,
});

const emit = defineEmits<{
  /** `v-model:open`: the user asked to close it. */
  (e: "update:open", open: boolean): void;
}>();

provideDrawer({ side: computed(() => props.side), size: computed(() => props.size) });
</script>

<template>
  <Dialog
    :open="open"
    :size="size"
    :close-on-overlay-click="closeOnOverlayClick"
    :close-on-escape="closeOnEscape"
    :initial-focus="initialFocus"
    :final-focus="finalFocus"
    :blur-overlay="blurOverlay"
    v-bind="$attrs"
    :class="['mild-drawer-overlay', `mild-drawer-overlay--${side}`]"
    @update:open="emit('update:open', $event)"
  >
    <slot />
  </Dialog>
</template>
