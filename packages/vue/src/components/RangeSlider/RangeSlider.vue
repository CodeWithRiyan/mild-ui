<!-- packages/vue/src/components/RangeSlider/RangeSlider.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import SliderControl from "../Slider/SliderControl.vue";
import type { RangeSliderProps } from "../../types/slider";

// Attributes (class, data-*) go on the root group.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<RangeSliderProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  thumbLabels: () => ["Minimum", "Maximum"],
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
  (e: "update:modelValue", value: [number, number]): void;
  /** Fired on every change while dragging or pressing keys. */
  (e: "change", value: [number, number]): void;
  /** Fired when a drag or key press settles. */
  (e: "commit", value: [number, number]): void;
}>();

/**
 * Two-thumb range slider on `@mild-ui/primitives/slider`: the thumbs share one rail and cannot
 * pass each other. The root is a `role="group"`, so `aria-label` / `aria-labelledby` name the
 * pair; each thumb is named by `thumbLabels`.
 */
const internal = ref<readonly [number, number]>(props.defaultValue ?? [props.min, props.max]);
const isControlled = computed(() => props.modelValue !== undefined);
const current = computed<readonly [number, number]>(() =>
  isControlled.value ? (props.modelValue as readonly [number, number]) : internal.value,
);

function asPair(values: readonly number[]): [number, number] {
  // The primitive always reports one value per thumb.
  return [values[0] as number, values[1] as number];
}

function onChange(values: number[]): void {
  const pair = asPair(values);
  if (!isControlled.value) internal.value = pair;
  emit("update:modelValue", pair);
  emit("change", pair);
}

function onCommit(values: number[]): void {
  emit("commit", asPair(values));
}
</script>

<template>
  <SliderControl
    role="group"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="$attrs"
    :values="current"
    :thumb-labels="thumbLabels"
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
