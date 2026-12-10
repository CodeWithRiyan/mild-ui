<!-- packages/vue/src/components/RangeSlider/RangeSlider.vue -->
<script setup lang="ts">
import { useControllable } from "../../composables/useControllable";
import SliderFrame from "../Slider/SliderFrame.vue";
import type { RangeSliderProps } from "../../types/value-input";

// Two thumbs on one slider (`@mild-ui/primitives/slider`, the multi-thumb slider pattern), each
// named by `thumbLabels`, in a group named by `aria-label` / `aria-labelledby` (`v-model`). Each
// thumb moves like a slider's, but only up to the other one: they never cross.
const props = withDefaults(defineProps<RangeSliderProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  min: 0,
  max: 100,
  step: 1,
  largeStep: 10,
  minStepsBetween: 0,
  orientation: "horizontal",
  size: "md",
  disabled: false,
  getValueText: undefined,
  thumbLabels: () => ["Minimum", "Maximum"],
  name: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: [number, number]): void;
  /** A change is done (a key, the end of a drag). */
  (e: "commit", value: [number, number]): void;
}>();

const state = useControllable<[number, number]>(
  () => props.modelValue,
  props.defaultValue ?? [props.min, props.max],
  (next) => emit("update:modelValue", next),
);
const text = (value: number) => (props.getValueText ? props.getValueText(value) : String(value));
</script>

<template>
  <SliderFrame
    role="group"
    class="mild-range-slider"
    :values="state.value.value"
    :min="min"
    :max="max"
    :step="step"
    :large-step="largeStep"
    :min-steps-between="minStepsBetween"
    :orientation="orientation"
    :size="size"
    :disabled="disabled"
    :get-value-text="text"
    :thumb-attrs="thumbLabels.map((label) => ({ 'aria-label': label }))"
    :name="name"
    @change="(values: number[]) => state.set([values[0], values[1]])"
    @commit="(values: number[]) => emit('commit', [values[0], values[1]])"
  />
</template>
