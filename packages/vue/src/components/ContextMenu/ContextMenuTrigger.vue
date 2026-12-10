<!-- packages/vue/src/components/ContextMenu/ContextMenuTrigger.vue -->
<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useMenuContext } from "../Menu/context";
import type { ContextMenuTriggerProps } from "../../types/overlay";

// The area whose right click (or menu key) opens the menu.
withDefaults(defineProps<ContextMenuTriggerProps>(), { outlined: false });
const context = useMenuContext("ContextMenuTrigger");
if (context.kind !== "context") {
  throw new Error("<ContextMenuTrigger> must be rendered inside <ContextMenu>.");
}
const element = ref<HTMLDivElement | null>(null);
watchEffect(() => {
  context.area.value = element.value;
});
</script>

<template>
  <div
    ref="element"
    :class="['mild-context-menu-trigger', outlined && 'mild-context-menu-trigger--outlined']"
  >
    <slot />
  </div>
</template>
