<!-- packages/vue/src/components/Drawer/DrawerContent.vue -->
<script setup lang="ts">
import { computed } from "vue";
import DialogContent from "../Dialog/DialogContent.vue";
import { useDrawerContext } from "./context";

// The panel of a `Drawer` (a DialogContent on its side). Attributes go to the panel.
const drawer = useDrawerContext();
const classes = computed(() => {
  const side = drawer?.side.value ?? "right";
  const size = drawer?.size.value ?? "md";
  return ["mild-drawer", `mild-drawer--${side}`, `mild-drawer--${size}`];
});
</script>

<template>
  <DialogContent :class="classes">
    <slot />
  </DialogContent>
</template>
