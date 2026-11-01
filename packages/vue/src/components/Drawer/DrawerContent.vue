<!-- packages/vue/src/components/Drawer/DrawerContent.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { cn } from "../../utils/cn";
import DialogContent from "../Dialog/DialogContent.vue";
import { useDrawerContext } from "./context";

// The drawer panel: a `role="dialog"` named by `DrawerTitle`.
const { side, size } = useDrawerContext("DrawerContent");
const classes = computed(() =>
  cn("mild-drawer", `mild-drawer--${side.value}`, `mild-drawer--${size.value}`),
);
</script>

<template>
  <DialogContent :class="classes"><slot /></DialogContent>
</template>
