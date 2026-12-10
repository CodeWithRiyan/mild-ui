<!-- packages/vue/src/components/Menu/MenuItem.vue -->
<script setup lang="ts">
import type { MenuItemProps } from "../../types/overlay";

// A `menuitem`. Emits `select` when activated (click, Enter, Space: the primitive clicks it);
// the menu then closes. A click listener that calls `preventDefault()` keeps it open.
const props = withDefaults(defineProps<MenuItemProps>(), {
  shortcut: undefined,
  destructive: false,
  inset: false,
  disabled: false,
  textValue: undefined,
});

const emit = defineEmits<{
  (e: "select"): void;
  (e: "click", event: MouseEvent): void;
}>();

function onClick(event: MouseEvent): void {
  emit("click", event);
  if (!props.disabled && !event.defaultPrevented) emit("select");
}
</script>

<template>
  <div
    role="menuitem"
    tabindex="-1"
    :aria-disabled="disabled ? 'true' : undefined"
    :data-text-value="textValue"
    :class="[
      'mild-menu__item',
      destructive && 'mild-menu__item--destructive',
      inset && 'mild-menu__item--inset',
    ]"
    @click="onClick"
  >
    <slot />
    <span v-if="shortcut !== undefined" class="mild-menu__shortcut" aria-hidden="true">{{
      shortcut
    }}</span>
  </div>
</template>
