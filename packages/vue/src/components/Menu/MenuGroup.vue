<!-- packages/vue/src/components/Menu/MenuGroup.vue -->
<script setup lang="ts">
import { computed, useSlots } from "vue";
import { useId } from "../../composables/useId";
import type { MenuGroupProps } from "../../types/overlay";

// A `group` of items, optionally with a visible label (prop or `label` slot) that names it.
const props = withDefaults(defineProps<MenuGroupProps>(), { label: undefined });
const slots = useSlots();
const labelId = `${useId()}-label`;
const labelled = computed(() => props.label !== undefined || slots.label !== undefined);
</script>

<template>
  <div role="group" :aria-labelledby="labelled ? labelId : undefined" class="mild-menu__group">
    <div v-if="labelled" :id="labelId" role="presentation" class="mild-menu__label">
      <slot name="label">{{ label }}</slot>
    </div>
    <slot />
  </div>
</template>
