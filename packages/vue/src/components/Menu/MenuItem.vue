<!-- packages/vue/src/components/Menu/MenuItem.vue -->
<script setup lang="ts">
import { cn } from "../../utils/cn";
import type { MenuItemProps } from "../../types/menu";

// An action. Choosing it emits `select` and closes the menu (unless `keepOpen`).
const props = withDefaults(defineProps<MenuItemProps>(), {
  disabled: false,
  variant: "default",
  keepOpen: false,
  shortcut: undefined,
});

const emit = defineEmits<{ (e: "select", event: MouseEvent): void }>();

function onClick(event: MouseEvent): void {
  if (!props.disabled) emit("select", event);
}
</script>

<template>
  <div
    role="menuitem"
    tabindex="-1"
    :aria-disabled="disabled || undefined"
    :data-keep-open="keepOpen ? '' : undefined"
    :class="cn('mild-menu__item', variant === 'danger' && 'mild-menu__item--danger')"
    @click="onClick"
  >
    <span class="mild-menu__item-label"><slot /></span>
    <span v-if="$slots.shortcut" class="mild-menu__shortcut"><slot name="shortcut" /></span>
    <span v-else-if="shortcut" class="mild-menu__shortcut">{{ shortcut }}</span>
  </div>
</template>
