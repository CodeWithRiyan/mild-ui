<!-- packages/vue/src/components/ContextMenu/ContextMenu.vue -->
<script setup lang="ts">
import { provideMenuRoot } from "../Menu/context";
import type { ContextMenuProps } from "../../types/overlay";

// A menu opened at the pointer by a right click on its `ContextMenuTrigger` area (or by the menu
// key / Shift+F10 on an element in it). It is a Menu: fill `ContextMenuContent` with the Menu
// items. Usually uncontrolled; `update:open` reports both opening and closing.
const props = withDefaults(defineProps<ContextMenuProps>(), {
  open: undefined,
  defaultOpen: false,
});

const emit = defineEmits<{
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

provideMenuRoot("context", props, (open) => emit("update:open", open));
</script>

<template>
  <slot />
</template>
