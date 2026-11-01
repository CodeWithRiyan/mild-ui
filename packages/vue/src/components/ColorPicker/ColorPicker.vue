<!-- packages/vue/src/components/ColorPicker/ColorPicker.vue -->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { hsvToHex, normalizeHex, type Hsv } from "@mild-ui/primitives/color";
import { cn } from "../../utils/cn";
import { DEFAULT_COLOR, DEFAULT_COLOR_LABELS, resolveHsv } from "../../utils/color-picker";
import { useControllableState } from "../../composables/useControllableState";
import { useId } from "../../composables/useId";
import { usePickerLayer } from "../../composables/usePickerLayer";
import Portal from "../Portal/Portal.vue";
import ColorPickerPanel from "./ColorPickerPanel.vue";
import type { ColorPickerProps } from "../../types/color-picker";

// Pick a colour from a popup with hue, saturation and brightness sliders (native range inputs, so
// the slider keys work as in the APG slider), a hex field and optional preset swatches. The value is
// always `#rrggbb`. Name the trigger with `aria-label`; the current colour is read after it.
const props = withDefaults(defineProps<ColorPickerProps>(), {
  modelValue: undefined,
  defaultValue: DEFAULT_COLOR,
  swatches: () => [],
  labels: undefined,
  open: undefined,
  defaultOpen: false,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  ariaDescribedby: undefined,
  size: "md",
  invalid: false,
  disabled: false,
  name: undefined,
  container: null,
});

const emit = defineEmits<{
  /** `v-model`: the colour as `#rrggbb`. */
  (e: "update:modelValue", value: string): void;
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

const text = computed(() => ({ ...DEFAULT_COLOR_LABELS, ...props.labels }));
const panelId = useId("mild-color-picker-panel");
const valueId = useId("mild-color-picker-value");
const color = useControllableState<string>(
  () =>
    props.modelValue === undefined ? undefined : (normalizeHex(props.modelValue) ?? DEFAULT_COLOR),
  normalizeHex(props.defaultValue) ?? DEFAULT_COLOR,
  (value) => emit("update:modelValue", value),
);
const openState = useControllableState<boolean>(
  () => props.open,
  props.defaultOpen,
  (value) => emit("update:open", value),
);
const isOpen = computed(() => openState.state.value && !props.disabled);
const trigger = ref<HTMLButtonElement | null>(null);
const panel = ref<{ $el: HTMLElement } | null>(null);
const panelElement = computed<HTMLElement | null>(() => panel.value?.$el ?? null);

// Whole-number HSV drops the hue of greys, so the last HSV is kept while it describes the colour.
let lastHsv: Hsv | null = null;
const hsv = computed(() => {
  lastHsv = resolveHsv(color.state.value, lastHsv);
  return lastHsv;
});

function close(restoreFocus = true): void {
  openState.set(false);
  if (restoreFocus) trigger.value?.focus();
}
usePickerLayer(
  () => (isOpen.value ? trigger.value : null),
  () => (isOpen.value ? panelElement.value : null),
  (reason) => close(reason === "escape"),
);
watch(panelElement, (element) => element?.querySelector<HTMLElement>("input")?.focus(), {
  flush: "post",
});

function changeHsv(next: Hsv): void {
  lastHsv = next;
  color.set(hsvToHex(next));
}
function changeHex(hex: string): void {
  lastHsv = null;
  color.set(hex);
}
const triggerName = computed(() =>
  props.ariaLabel ? `${props.ariaLabel}, ${color.state.value}` : undefined,
);
const triggerLabelledby = computed(() =>
  props.ariaLabelledby && !props.ariaLabel ? `${props.ariaLabelledby} ${valueId}` : undefined,
);
</script>

<template>
  <div class="mild-color-picker">
    <button
      ref="trigger"
      type="button"
      :class="
        cn(
          'mild-color-picker__trigger',
          `mild-color-picker__trigger--${size}`,
          isOpen && 'mild-color-picker__trigger--open',
          invalid && 'mild-color-picker__trigger--error',
        )
      "
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? panelId : undefined"
      :data-invalid="invalid ? '' : undefined"
      :aria-describedby="ariaDescribedby"
      :aria-label="triggerName"
      :aria-labelledby="triggerLabelledby"
      @click="isOpen ? close() : openState.set(true)"
    >
      <span
        class="mild-color-picker__swatch"
        :style="{ backgroundColor: color.state.value }"
        aria-hidden="true"
      />
      <span :id="valueId" class="mild-color-picker__value">{{ color.state.value }}</span>
    </button>
    <input v-if="name" type="hidden" :name="name" :value="color.state.value" />
    <Portal v-if="isOpen" :container="container">
      <ColorPickerPanel
        :id="panelId"
        ref="panel"
        :label="ariaLabel ?? text.dialog"
        :value="color.state.value"
        :hsv="hsv"
        :swatches="swatches"
        :labels="text"
        @hsv="changeHsv"
        @hex="changeHex"
      />
    </Portal>
  </div>
</template>
