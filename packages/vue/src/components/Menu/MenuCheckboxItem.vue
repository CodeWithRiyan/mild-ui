<!-- packages/vue/src/components/Menu/MenuCheckboxItem.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { cn } from "../../utils/cn";
import type { MenuCheckboxItemProps } from "../../types/menu";

// An item that toggles a boolean. Controlled with `v-model:checked`, or uncontrolled.
const props = withDefaults(defineProps<MenuCheckboxItemProps>(), {
  checked: undefined,
  defaultChecked: false,
  disabled: false,
  variant: "default",
  keepOpen: false,
  shortcut: undefined,
});

const emit = defineEmits<{
  (e: "update:checked", checked: boolean): void;
  (e: "change", checked: boolean): void;
}>();

const internal = ref(props.defaultChecked);
const isChecked = computed(() => props.checked ?? internal.value);

function onClick(): void {
  if (props.disabled) return;
  const next = !isChecked.value;
  if (props.checked === undefined) internal.value = next;
  emit("update:checked", next);
  emit("change", next);
}
</script>

<template>
  <div
    role="menuitemcheckbox"
    tabindex="-1"
    :aria-checked="isChecked"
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
        v-if="isChecked"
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
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
    <span class="mild-menu__item-label"><slot /></span>
    <span v-if="$slots.shortcut" class="mild-menu__shortcut"><slot name="shortcut" /></span>
    <span v-else-if="shortcut" class="mild-menu__shortcut">{{ shortcut }}</span>
  </div>
</template>
