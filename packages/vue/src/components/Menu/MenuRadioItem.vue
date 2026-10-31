<!-- packages/vue/src/components/Menu/MenuRadioItem.vue -->
<script setup lang="ts">
import { computed } from "vue";
import { cn } from "../../utils/cn";
import { useMenuRadio } from "./context";
import type { MenuRadioItemProps } from "../../types/menu";

// One choice inside a `MenuRadioGroup`.
const props = withDefaults(defineProps<MenuRadioItemProps>(), {
  disabled: false,
  variant: "default",
  keepOpen: false,
  shortcut: undefined,
});

const group = useMenuRadio("MenuRadioItem");
const checked = computed(() => group.value.value === props.value);

function onClick(): void {
  if (!props.disabled) group.select(props.value);
}
</script>

<template>
  <div
    role="menuitemradio"
    tabindex="-1"
    :aria-checked="checked"
    :aria-disabled="disabled || undefined"
    :data-keep-open="keepOpen ? '' : undefined"
    :class="
      cn(
        'mild-menu__item mild-menu__item--checkable',
        variant === 'danger' && 'mild-menu__item--danger',
      )
    "
    @click="onClick"
  >
    <span class="mild-menu__indicator" aria-hidden="true">
      <svg
        v-if="checked"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />
      </svg>
    </span>
    <span class="mild-menu__item-label"><slot /></span>
    <span v-if="$slots.shortcut" class="mild-menu__shortcut"><slot name="shortcut" /></span>
    <span v-else-if="shortcut" class="mild-menu__shortcut">{{ shortcut }}</span>
  </div>
</template>
