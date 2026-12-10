<!-- packages/vue/src/components/Menu/MenuSub.vue -->
<script setup lang="ts">
import { provide } from "vue";
import { useId } from "../../composables/useId";
import { MenuSubKey } from "./context";

// A submenu: a `MenuSubTrigger` (an item) that opens a `MenuSubContent` beside it.
const id = useId();
provide(MenuSubKey, { triggerId: `${id}-trigger`, contentId: `${id}-content` });
</script>

<template>
  <slot />
</template>
