<!-- packages/vue/src/components/PinInput/PinInput.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { createPinInput } from "@mild-ui/primitives/pin-input";
import { useMachine } from "../../composables/useMachine";
import { cn } from "../../utils/cn";
import { inputVariants } from "../../utils/input";
import { pinInputVariants } from "../../utils/number-input";
import type { PinInputProps } from "../../types/pin-input";

const CELL_SELECTOR = "input[data-pin-cell]";

const props = withDefaults(defineProps<PinInputProps>(), {
  length: 6,
  modelValue: undefined,
  defaultValue: "",
  type: "numeric",
  mask: false,
  size: "md",
  disabled: false,
  invalid: false,
  name: undefined,
  placeholder: undefined,
  getInputLabel: (index: number, length: number) => `Digit ${index + 1} of ${length}`,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string): void;
  /** Fired when the user changes the code. */
  (e: "change", value: string): void;
  /** Fired when the user fills the last cell. */
  (e: "complete", value: string): void;
}>();

/**
 * One-time-code field: one cell per character. Typing advances, Backspace steps back, arrow keys
 * move, and a pasted (or autofilled) code is spread over the cells. Every cell carries
 * `autocomplete="one-time-code"`. Behaviour comes from `@mild-ui/primitives/pin-input`. Name the
 * group with `aria-label` or `aria-labelledby`.
 */
const group = ref<HTMLDivElement | null>(null);
const internal = ref(props.defaultValue);
const isControlled = computed(() => props.modelValue !== undefined);
const value = computed(() => (isControlled.value ? String(props.modelValue) : internal.value));

useMachine(
  group,
  (element: HTMLDivElement, options) =>
    createPinInput({
      element,
      inputs: Array.from(element.querySelectorAll<HTMLInputElement>(CELL_SELECTOR)),
      ...options,
    }),
  () => ({
    value: value.value,
    type: props.type,
    mask: props.mask,
    onChange: (next: string) => {
      if (!isControlled.value) internal.value = next;
      emit("update:modelValue", next);
      emit("change", next);
    },
    onComplete: (next: string) => emit("complete", next),
  }),
  (instance, options) => {
    instance.setOptions({ type: options.type, mask: options.mask });
    instance.setValue(options.value);
  },
  () => props.length,
);

const initialCharacters = Array.from(value.value);
const cellClasses = computed(() =>
  cn(
    inputVariants({
      size: props.size,
      fullWidth: false,
      error: props.invalid,
      disabled: props.disabled,
    }),
    "mild-pin-input__cell",
  ),
);
</script>

<template>
  <div
    ref="group"
    role="group"
    :class="pinInputVariants({ size })"
    :data-disabled="disabled ? '' : undefined"
  >
    <input
      v-for="index in length"
      :key="index"
      data-pin-cell=""
      :type="mask ? 'password' : 'text'"
      :inputmode="type === 'numeric' ? 'numeric' : 'text'"
      autocomplete="one-time-code"
      :pattern="type === 'numeric' ? '[0-9]*' : undefined"
      :aria-label="getInputLabel(index - 1, length)"
      :aria-invalid="invalid || undefined"
      :disabled="disabled"
      :placeholder="placeholder"
      :value.attr="initialCharacters[index - 1] ?? ''"
      :class="cellClasses"
    />
    <input v-if="name" type="hidden" :name="name" :value="value" />
  </div>
</template>
