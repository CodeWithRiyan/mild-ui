<!-- packages/vue/src/components/Menu/MenuSubContent.vue -->
<script setup lang="ts">
import Portal from "../Portal/Portal.vue";
import { useSubContext } from "./context";

// The submenu (`role="menu"`, named by its item), in a `Portal`. The primitive shows, hides and
// places it; it renders hidden.
defineOptions({ inheritAttrs: false });
const sub = useSubContext("MenuSubContent");
</script>

<template>
  <Portal>
    <div
      v-bind="$attrs"
      :id="sub.contentId"
      role="menu"
      tabindex="-1"
      :aria-labelledby="sub.triggerId"
      hidden
      data-state="closed"
      class="mild-menu"
    >
      <slot />
    </div>
  </Portal>
</template>
