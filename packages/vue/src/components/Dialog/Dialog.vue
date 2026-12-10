<!-- packages/vue/src/components/Dialog/Dialog.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { cn } from "../../utils/cn";
import Portal from "../Portal/Portal.vue";
import { useId } from "../../composables/useId";
import { provideDialog } from "./context";
import type { DialogProps } from "../../types/dialog";

// Attributes (class, style) go on the overlay, not on the teleport.
defineOptions({ inheritAttrs: false });

// Modal dialog root. Controlled through `v-model:open`. While open it renders its children in
// a `Portal` under an overlay, traps focus, locks the page scroll, closes on Escape (and on the
// overlay) and returns focus to the trigger when it closes. Behaviour comes from
// `@mild-ui/primitives/dialog`, bound by `DialogContent`, on the shared overlay stack: nested
// dialogs, and tooltips inside them, close one at a time from the top.
const props = withDefaults(defineProps<DialogProps>(), {
  role: "dialog",
  size: "md",
  closeOnOverlayClick: undefined,
  closeOnEscape: true,
  initialFocus: undefined,
  finalFocus: undefined,
  blurOverlay: false,
});

const emit = defineEmits<{
  /** `v-model:open`: the user asked to close it (Escape, the overlay, a close button). */
  (e: "update:open", open: boolean): void;
}>();

const baseId = useId();

const closeOnOverlayClick = computed(
  () => props.closeOnOverlayClick ?? props.role !== "alertdialog",
);

function close(): void {
  emit("update:open", false);
}

provideDialog({
  role: computed(() => props.role),
  size: computed(() => props.size),
  closeOnEscape: computed(() => props.closeOnEscape),
  closeOnOverlayClick,
  titleId: `${baseId}-title`,
  descriptionId: `${baseId}-description`,
  hasTitle: ref(false),
  hasDescription: ref(false),
  initialFocus: computed(() => props.initialFocus),
  finalFocus: computed(() => props.finalFocus),
  close,
});
</script>

<template>
  <!-- The portal renders nothing on the server: the dialog mounts once the page is hydrated.
       A click on the overlay is an outside click of the panel, routed by the overlay stack to
       the topmost dialog only. -->
  <Portal v-if="open">
    <div
      :class="cn('mild-modal-overlay', blurOverlay && 'mild-modal-overlay--blur')"
      data-dialog-overlay=""
      v-bind="$attrs"
    >
      <slot />
    </div>
  </Portal>
</template>
