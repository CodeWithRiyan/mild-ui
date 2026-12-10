<!-- packages/vue/src/components/ColorPicker/ColorPicker.vue -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  createColorArea,
  hexToHsv,
  hsvToHex,
  parseHex,
  toHex,
  type ColorAreaInstance,
  type ColorAreaValue,
  type HSV,
} from "@mild-ui/primitives/color-picker";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import Slider from "../Slider/Slider.vue";
import type { ColorPickerProps } from "../../types/composite";

// A colour (`v-model`, "#rrggbb") picked three ways, in a group named by `label` ("Color"): a 2D
// slider for saturation and brightness (`@mild-ui/primitives/color-picker`: ArrowLeft / Right,
// ArrowUp / Down, Shift for 10; press and drag), a hue slider (the Slider, 0-360°) and a hex field
// (read on Enter or when left; "#36c" works; anything else is marked invalid). The colour is kept
// as HSV so the hue survives a grey or black. Attributes go to the group.
const props = withDefaults(defineProps<ColorPickerProps>(), {
  modelValue: undefined,
  defaultValue: "#3b82f6",
  label: "Color",
  disabled: false,
  name: undefined,
  ui: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string): void;
}>();

const FALLBACK: HSV = { h: 217, s: 76, v: 96 };
/** The rainbow of the hue slider's track, red to red. */
const HUE_GRADIENT = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
  .map((hue) => `hsl(${hue} 100% 50%)`)
  .join(", ")})`;

const state = useControllable<string>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const hsv = ref<HSV>(hexToHsv(state.value.value) ?? FALLBACK);
const text = ref(state.value.value);
const textInvalid = ref(false);
const hex = computed(() => hsvToHex(hsv.value));
// A colour from the parent (not the one this picker just made) resets the controls.
watch(
  () => state.value.value,
  (value) => {
    if (hsvToHex(hsv.value) !== value.toLowerCase()) hsv.value = hexToHsv(value) ?? hsv.value;
    text.value = value;
    textInvalid.value = false;
  },
);

function change(next: HSV): void {
  hsv.value = next;
  const nextHex = hsvToHex(next);
  text.value = nextHex;
  textInvalid.value = false;
  if (nextHex !== state.value.value) state.set(nextHex);
}

const area = ref<HTMLDivElement | null>(null);
useMachine(
  area,
  (element, options) => createColorArea({ element, ...options }),
  () => ({
    value: { s: hsv.value.s, v: hsv.value.v },
    disabled: props.disabled,
    onChange: (next: ColorAreaValue) => change({ ...hsv.value, ...next }),
  }),
  (instance: ColorAreaInstance) => {
    instance.setDisabled(props.disabled);
    instance.setValue({ s: hsv.value.s, v: hsv.value.v });
  },
);

function commitText(): void {
  const rgb = parseHex(text.value);
  if (!rgb) {
    textInvalid.value = true;
    return;
  }
  const normalized = toHex(rgb);
  text.value = normalized;
  textInvalid.value = false;
  if (normalized !== hex.value) change(hexToHsv(normalized)!);
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Enter") commitText();
}

const hue = computed(() => Math.round(hsv.value.h));
const style = computed(() => ({
  "--mild-color-picker-hue": `hsl(${hue.value} 100% 50%)`,
  "--mild-color-picker-hue-gradient": HUE_GRADIENT,
  "--mild-color-picker-color": hex.value,
}));
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="mild-color-picker"
    :data-disabled="disabled ? '' : undefined"
    :style="style"
  >
    <!-- The primitive keeps these up to date; rendered too for the server markup. -->
    <div
      ref="area"
      role="slider"
      :tabindex="disabled ? -1 : 0"
      aria-roledescription="2D slider"
      aria-label="Saturation and brightness"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(hsv.s)"
      :aria-valuetext="`Saturation ${Math.round(hsv.s)}%, Brightness ${Math.round(hsv.v)}%`"
      :aria-disabled="disabled ? 'true' : undefined"
      :class="['mild-color-picker__area', ui?.area]"
    >
      <span
        aria-hidden="true"
        :class="['mild-color-picker__thumb', ui?.thumb]"
        :style="{ left: `${hsv.s}%`, top: `${100 - hsv.v}%` }"
      />
    </div>
    <Slider
      aria-label="Hue"
      :min="0"
      :max="360"
      :model-value="hue"
      :get-value-text="(value: number) => `${value} degrees`"
      :disabled="disabled"
      size="sm"
      :class="['mild-color-picker__hue', ui?.hue]"
      @update:model-value="(value: number) => change({ ...hsv, h: value })"
    />
    <div :class="['mild-color-picker__fields', ui?.fields]">
      <span aria-hidden="true" :class="['mild-color-picker__swatch', ui?.swatch]" />
      <input
        v-model="text"
        type="text"
        aria-label="Hex color"
        autocomplete="off"
        spellcheck="false"
        maxlength="7"
        :disabled="disabled"
        :aria-invalid="textInvalid ? 'true' : undefined"
        :class="['mild-color-picker__hex', ui?.hex]"
        @blur="commitText"
        @keydown="onKeydown"
      />
    </div>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="hex" />
  </div>
</template>
