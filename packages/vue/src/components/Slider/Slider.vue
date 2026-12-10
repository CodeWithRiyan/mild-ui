<!-- packages/vue/src/components/Slider/Slider.vue -->
<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { snapToStep } from "@mild-ui/primitives/slider";
import { useControllable } from "../../composables/useControllable";
import SliderFrame from "./SliderFrame.vue";
import type { SliderProps } from "../../types/value-input";

// A slider (`role="slider"`) for a value between `min` and `max`, in `step`s (`v-model`). Arrows
// move one step, PageUp / PageDown ten, Home / End go to the ends; the track can be pressed and
// dragged. `aria-label` / `aria-labelledby` name the thumb; other attributes go on the root.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<SliderProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  min: 0,
  max: 100,
  step: 1,
  largeStep: 10,
  orientation: "horizontal",
  size: "md",
  disabled: false,
  getValueText: undefined,
  showValue: false,
  name: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number): void;
  /** A change is done (a key, the end of a drag). */
  (e: "commit", value: number): void;
}>();

const attrs = useAttrs();
const state = useControllable(
  () => props.modelValue,
  props.defaultValue ?? props.min,
  (next) => emit("update:modelValue", next),
);
const text = (value: number) => (props.getValueText ? props.getValueText(value) : String(value));
const rootAttrs = computed(() => {
  const { "aria-label": _label, "aria-labelledby": _labelledby, ...rest } = attrs;
  return rest;
});
const thumbAttrs = computed(() => [
  {
    "aria-label": attrs["aria-label"] as string | undefined,
    "aria-labelledby": attrs["aria-labelledby"] as string | undefined,
  },
]);
</script>

<template>
  <SliderFrame
    v-bind="rootAttrs"
    :values="[state.value.value]"
    :min="min"
    :max="max"
    :step="step"
    :large-step="largeStep"
    :min-steps-between="0"
    :orientation="orientation"
    :size="size"
    :disabled="disabled"
    :get-value-text="text"
    :thumb-attrs="thumbAttrs"
    :name="name"
    @change="(values: number[]) => state.set(values[0])"
    @commit="(values: number[]) => emit('commit', values[0])"
  >
    <span v-if="showValue" class="mild-slider__value" aria-hidden="true">{{
      text(snapToStep(state.value.value, min, max, step))
    }}</span>
  </SliderFrame>
</template>
