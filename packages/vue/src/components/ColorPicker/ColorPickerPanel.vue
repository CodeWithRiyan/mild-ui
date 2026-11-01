<!-- packages/vue/src/components/ColorPicker/ColorPickerPanel.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { hsvToHex, normalizeHex, type Hsv } from "@mild-ui/primitives/color";
import { HUE_SPECTRUM } from "../../utils/color-picker";
import type { ColorPickerLabels } from "../../types/color-picker";

// The popup of a `ColorPicker`: three sliders, a hex field and the preset swatches.
const props = defineProps<{
  id: string;
  label: string;
  value: string;
  hsv: Hsv;
  swatches: readonly string[];
  labels: ColorPickerLabels;
}>();

const emit = defineEmits<{
  (e: "hsv", hsv: Hsv): void;
  (e: "hex", hex: string): void;
}>();

const draft = ref<string | null>(null);
const typedHex = computed(() => draft.value ?? props.value);
const hexInvalid = computed(() => normalizeHex(typedHex.value) === null);
const style = computed(() => ({
  "--mild-color-picker-hue": hsvToHex({ h: props.hsv.h, s: 100, v: 100 }),
  "--mild-color-picker-spectrum": HUE_SPECTRUM,
}));
const swatchColors = computed(() =>
  props.swatches.flatMap((swatch) => {
    const hex = normalizeHex(swatch);
    return hex ? [hex] : [];
  }),
);
const channels = computed(() => [
  { key: "h", label: props.labels.hue, max: 360, track: "hue", value: props.hsv.h },
  { key: "s", label: props.labels.saturation, max: 100, track: "saturation", value: props.hsv.s },
  { key: "v", label: props.labels.brightness, max: 100, track: "brightness", value: props.hsv.v },
]);

function changeChannel(key: "h" | "s" | "v", event: Event): void {
  emit("hsv", { ...props.hsv, [key]: Number((event.target as HTMLInputElement).value) });
}
function changeHex(event: Event): void {
  const next = (event.target as HTMLInputElement).value;
  draft.value = next;
  const hex = normalizeHex(next);
  if (hex) emit("hex", hex);
}
function pickSwatch(hex: string): void {
  draft.value = null;
  emit("hex", hex);
}
</script>

<template>
  <div :id="id" role="dialog" :aria-label="label" class="mild-color-picker__panel" :style="style">
    <div class="mild-color-picker__preview" :style="{ backgroundColor: value }" />
    <label v-for="channel in channels" :key="channel.key" class="mild-color-picker__channel">
      <span class="mild-color-picker__channel-label">{{ channel.label }}</span>
      <input
        type="range"
        :class="['mild-color-picker__range', `mild-color-picker__range--${channel.track}`]"
        min="0"
        :max="channel.max"
        step="1"
        :value="channel.value"
        @input="changeChannel(channel.key as 'h' | 's' | 'v', $event)"
      />
    </label>
    <label class="mild-color-picker__channel">
      <span class="mild-color-picker__channel-label">{{ labels.hex }}</span>
      <input
        type="text"
        class="mild-color-picker__hex"
        :value="typedHex"
        maxlength="7"
        spellcheck="false"
        autocomplete="off"
        :aria-invalid="hexInvalid ? 'true' : undefined"
        @input="changeHex"
        @blur="draft = null"
      />
    </label>
    <div
      v-if="swatchColors.length > 0"
      role="group"
      :aria-label="labels.swatches"
      class="mild-color-picker__swatches"
    >
      <button
        v-for="hex in swatchColors"
        :key="hex"
        type="button"
        class="mild-color-picker__swatch-button"
        :style="{ backgroundColor: hex }"
        :aria-label="hex"
        :aria-pressed="hex === value"
        @click="pickSwatch(hex)"
      />
    </div>
  </div>
</template>
