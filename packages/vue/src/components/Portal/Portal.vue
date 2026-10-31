<!-- packages/vue/src/components/Portal/Portal.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { resolvePortalContainer } from "@mild-ui/primitives/portal";
import type { PortalProps } from "../../types/portal";

// Renders its children into another part of the document (the body by default) so an overlay
// escapes clipping and stacking contexts. The mount target comes from
// `@mild-ui/primitives/portal`, the same module Popover and Menu overlays stack on.
const props = withDefaults(defineProps<PortalProps>(), { container: null, disabled: false });

// Teleports cannot be server-rendered: the portal mounts once the page is hydrated.
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});

const target = computed(() => (mounted.value ? resolvePortalContainer(props.container) : null));
</script>

<template>
  <slot v-if="disabled" />
  <Teleport v-else-if="target" :to="target">
    <slot />
  </Teleport>
</template>
