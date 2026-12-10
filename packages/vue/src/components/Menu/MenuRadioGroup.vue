<!-- packages/vue/src/components/Menu/MenuRadioGroup.vue -->
<script setup lang="ts">
import { provide } from "vue";
import { useControllable } from "../../composables/useControllable";
import MenuGroup from "./MenuGroup.vue";
import { MenuRadioGroupKey } from "./context";
import type { MenuRadioGroupProps } from "../../types/overlay";

// A group of `MenuRadioItem`s, one of them checked (`v-model`).
const props = withDefaults(defineProps<MenuRadioGroupProps>(), {
  modelValue: undefined,
  defaultValue: null,
  label: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string): void;
}>();

const state = useControllable<string | null>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next as string),
);

provide(MenuRadioGroupKey, { value: state.value, setValue: (value: string) => state.set(value) });
</script>

<template>
  <MenuGroup :label="label">
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <slot />
  </MenuGroup>
</template>
