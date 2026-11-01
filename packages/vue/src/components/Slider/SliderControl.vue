<!-- packages/vue/src/components/Slider/SliderControl.vue -->
<!-- Internal: the rail, range and thumbs shared by Slider and RangeSlider. Not exported. -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { createSlider } from "@mild-ui/primitives/slider";
import { useMachine } from "../../composables/useMachine";
import { sliderPercent, sliderVariants } from "../../utils/slider";
import type { SliderControlProps, SliderDirection } from "../../types/slider";

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SliderControlProps>(), {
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
  thumbLabelledby: undefined,
});

const emit = defineEmits<{
  (e: "change", values: number[]): void;
  (e: "commit", values: number[]): void;
}>();

const THUMB_SELECTOR = "[data-slider-thumb]";
const track = ref<HTMLDivElement | null>(null);

/** The computed text direction; `dir` wins when given. */
function directionOf(element: HTMLElement, dir: SliderDirection | undefined): SliderDirection {
  if (dir) return dir;
  return getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}

useMachine(
  track,
  (element: HTMLDivElement, options) =>
    createSlider({
      element,
      thumbs: Array.from(element.querySelectorAll<HTMLElement>(THUMB_SELECTOR)),
      ...options,
      dir: directionOf(element, options.dir),
    }),
  () => ({
    values: props.values.slice(),
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    orientation: props.orientation,
    dir: props.dir,
    disabled: props.disabled,
    onChange: (next: number[]) => emit("change", next),
    onChangeEnd: (next: number[]) => emit("commit", next),
  }),
  (instance, options) => {
    const { values, onChange: _onChange, onChangeEnd: _onChangeEnd, ...settings } = options;
    instance.setOptions({ ...settings, dir: directionOf(instance.element, options.dir) });
    instance.setValues(values);
  },
);

// The primitive clamps on mount; clamping here keeps server markup and first paint in step.
const shown = computed(() =>
  props.values.map((value) => Math.min(Math.max(value, props.min), props.max)),
);
const percents = computed(() => shown.value.map((v) => sliderPercent(v, props.min, props.max)));
const rangeStyle = computed(() => ({
  "--mild-slider-start": `${props.values.length > 1 ? (percents.value[0] as number) : 0}%`,
  "--mild-slider-end": `${percents.value[percents.value.length - 1] as number}%`,
}));

function lowerBound(index: number): number {
  return index > 0 ? (shown.value[index - 1] as number) : props.min;
}

function upperBound(index: number): number {
  return index < shown.value.length - 1 ? (shown.value[index + 1] as number) : props.max;
}
</script>

<template>
  <div
    :class="sliderVariants({ size })"
    :data-orientation="orientation"
    :data-disabled="disabled ? '' : undefined"
    :data-invalid="invalid ? '' : undefined"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="$attrs"
  >
    <div ref="track" class="mild-slider__track">
      <div class="mild-slider__range" :style="rangeStyle" />
      <span
        v-for="(value, index) in shown"
        :key="index"
        data-slider-thumb=""
        class="mild-slider__thumb"
        role="slider"
        :tabindex="disabled ? -1 : 0"
        :aria-label="thumbLabels[index]"
        :aria-labelledby="thumbLabelledby"
        :aria-orientation="orientation"
        :aria-valuemin="lowerBound(index)"
        :aria-valuemax="upperBound(index)"
        :aria-valuenow="value"
        :aria-valuetext="getValueText?.(value)"
        :aria-disabled="disabled || undefined"
        :aria-invalid="invalid || undefined"
        :style="{ '--mild-slider-position': `${percents[index] as number}%` }"
      />
    </div>
    <template v-if="name">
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
