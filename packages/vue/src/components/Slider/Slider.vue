<!-- packages/vue/src/components/Slider/Slider.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import SliderControl from "./SliderControl.vue";
import type { SliderProps } from "../../types/slider";

// Attributes (class, data-*) go on the root; the accessible name goes on the thumb.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SliderProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  min: 0,
  max: 100,
  step: 1,
  largeStep: undefined,
  size: "md",
  orientation: "horizontal",
  dir: undefined,
  disabled: false,
  invalid: false,
  name: undefined,
  getValueText: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number): void;
  /** Fired on every change while dragging or pressing keys. */
  (e: "change", value: number): void;
  /** Fired when a drag or key press settles. */
  (e: "commit", value: number): void;
}>();

/**
 * Single-value slider. Behaviour (`role="slider"`, Arrow, PageUp/PageDown, Home/End and drag)
 * comes from `@mild-ui/primitives/slider`; this component renders and maps props. Give it an
 * accessible name with `aria-label` or `aria-labelledby`: they are applied to the thumb.
 */
const internal = ref(props.defaultValue ?? props.min);
const isControlled = computed(() => props.modelValue !== undefined);
const current = computed(() => (isControlled.value ? Number(props.modelValue) : internal.value));

function onChange(values: number[]): void {
  const next = values[0] ?? current.value;
  if (!isControlled.value) internal.value = next;
  emit("update:modelValue", next);
  emit("change", next);
}

function onCommit(values: number[]): void {
  emit("commit", values[0] ?? current.value);
}
</script>

<template>
  <SliderControl
    v-bind="$attrs"
    :values="[current]"
    :thumb-labels="[ariaLabel]"
    :thumb-labelledby="ariaLabelledby"
    :min="min"
    :max="max"
    :step="step"
    :large-step="largeStep"
    :size="size"
    :orientation="orientation"
    :dir="dir"
    :disabled="disabled"
    :invalid="invalid"
    :name="name"
    :get-value-text="getValueText"
    @change="onChange"
    @commit="onCommit"
  />
</template>
