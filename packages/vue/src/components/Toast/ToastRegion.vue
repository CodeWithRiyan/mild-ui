<!-- packages/vue/src/components/Toast/ToastRegion.vue -->
<script setup lang="ts">
import type { ToastRegionProps } from "../../types/toast";

// The landmark that stacks the toasts of one placement. A click on a toast is not an outside
// click of an open dialog (`data-mild-overlay-branch`, see the overlay stack).
withDefaults(defineProps<ToastRegionProps>(), { label: "Notifications" });
</script>

<template>
  <div
    role="region"
    :aria-label="label"
    :data-placement="placement"
    data-mild-overlay-branch=""
    :class="['mild-toast-region', `mild-toast-region--${placement}`]"
  >
    <slot />
  </div>
</template>
