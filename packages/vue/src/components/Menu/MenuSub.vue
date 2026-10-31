<!-- packages/vue/src/components/Menu/MenuSub.vue -->
<script setup lang="ts">
import type { MenuSubProps } from "../../types/menu";

// A nested menu. Right Arrow (Left in right-to-left text), Enter, Space or a click opens it.
// The primitive shows the submenu by clearing `hidden` and keeps `aria-expanded` in step.
withDefaults(defineProps<MenuSubProps>(), { disabled: false });
</script>

<template>
  <div role="none" class="mild-menu__sub">
    <div
      role="menuitem"
      tabindex="-1"
      aria-haspopup="menu"
      aria-expanded="false"
      :aria-disabled="disabled || undefined"
      class="mild-menu__item"
    >
      <span class="mild-menu__item-label">{{ label }}</span>
      <svg
        class="mild-menu__chevron"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="m9 6 6 6-6 6" />
      </svg>
    </div>
    <div role="menu" :aria-label="label" hidden class="mild-menu mild-menu--sub"><slot /></div>
  </div>
</template>
