<!-- packages/vue/src/components/Menu/MenuRadioGroup.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { provideMenuRadio } from "./context";
import type { MenuRadioGroupProps } from "../../types/menu";

// A group of mutually exclusive `MenuRadioItem`s. `v-model` holds the selected value.
const props = withDefaults(defineProps<MenuRadioGroupProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "change", value: string): void;
}>();

const internal = ref(props.defaultValue);
const value = computed(() => props.modelValue ?? internal.value);

provideMenuRadio({
  value,
  select(next) {
    if (props.modelValue === undefined) internal.value = next;
    emit("update:modelValue", next);
    emit("change", next);
  },
});
</script>

<template>
  <div role="group" class="mild-menu__group"><slot /></div>
</template>
