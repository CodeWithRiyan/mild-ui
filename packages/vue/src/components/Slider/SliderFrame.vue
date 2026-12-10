<!-- packages/vue/src/components/Slider/SliderFrame.vue -->
<script setup lang="ts">
import { computed, nextTick, ref, watchEffect } from "vue";
import {
  createSlider,
  percentOf,
  snapToStep,
  type SliderInstance,
} from "@mild-ui/primitives/slider";
import { useMachine } from "../../composables/useMachine";
import type { SliderOrientation, ValueInputSize } from "../../types/value-input";

// Track, range and thumbs, bound to `@mild-ui/primitives/slider` (role="slider" and its
// aria-value*, min / max / step and clamping, the keys, dragging, thumbs that never cross).
// Internal: Slider and RangeSlider render it with one and two thumbs.
const props = defineProps<{
  values: number[];
  min: number;
  max: number;
  step: number;
  largeStep: number;
  minStepsBetween: number;
  orientation: SliderOrientation;
  size: ValueInputSize;
  disabled: boolean;
  getValueText: (value: number, index: number) => string;
  /** The attributes of each thumb (its name). */
  thumbAttrs: Array<Record<string, string | undefined>>;
  name?: string;
}>();

const emit = defineEmits<{
  (e: "change", values: number[]): void;
  (e: "commit", values: number[]): void;
}>();

const element = ref<HTMLDivElement | null>(null);

function sync(instance: SliderInstance): void {
  instance.setOptions({
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    minStepsBetween: props.minStepsBetween,
    orientation: props.orientation,
    disabled: props.disabled,
    getValueText: props.getValueText,
  });
  instance.setValues(props.values);
}

const { instance } = useMachine(
  element,
  (el, options) => createSlider({ element: el, ...options }),
  () => ({
    values: props.values,
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    minStepsBetween: props.minStepsBetween,
    orientation: props.orientation,
    disabled: props.disabled,
    getValueText: props.getValueText,
    onChange: (values: number[]) => {
      emit("change", values);
      // A parent that ignores the change re-renders nothing: sync back on the next tick.
      void nextTick(() => instance.value && sync(instance.value));
    },
    onCommit: (values: number[]) => emit("commit", values),
  }),
);
// After every change of the props, once the DOM is patched (not from inside the primitive's
// own callback, where a `v-model` parent's new value has not arrived yet).
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });

const shown = computed(() =>
  props.values.map((value) => snapToStep(value, props.min, props.max, props.step)),
);
const percents = computed(() => shown.value.map((value) => percentOf(value, props.min, props.max)));
const rootStyle = computed(() => ({
  "--mild-slider-range-start": `${percents.value.length > 1 ? percents.value[0] : 0}%`,
  "--mild-slider-range-end": `${percents.value[percents.value.length - 1]}%`,
}));

function bound(index: number, side: "low" | "high"): number {
  const values = shown.value;
  if (side === "low") return values.length > 1 && index > 0 ? values[index - 1] : props.min;
  return values.length > 1 && index < values.length - 1 ? values[index + 1] : props.max;
}
</script>

<template>
  <div
    ref="element"
    :data-orientation="orientation"
    :data-disabled="disabled ? '' : undefined"
    :class="['mild-slider', `mild-slider--${size}`]"
    :style="rootStyle"
  >
    <div class="mild-slider__track"><div class="mild-slider__range" /></div>
    <!-- The primitive keeps the aria-value* up to date; rendered too for the server markup. -->
    <span
      v-for="(value, index) in shown"
      :key="index"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      :aria-valuemin="bound(index, 'low')"
      :aria-valuemax="bound(index, 'high')"
      :aria-valuenow="value"
      :aria-valuetext="getValueText(value, index)"
      :aria-orientation="orientation"
      :aria-disabled="disabled ? 'true' : undefined"
      v-bind="thumbAttrs[index]"
      class="mild-slider__thumb"
      :style="{ '--mild-slider-thumb-position': `${percents[index]}%` }"
    />
    <slot />
    <template v-if="name !== undefined">
      <input
        v-for="(value, index) in shown"
        :key="index"
        type="hidden"
        :name="name"
        :value="value"
      />
    </template>
  </div>
</template>
