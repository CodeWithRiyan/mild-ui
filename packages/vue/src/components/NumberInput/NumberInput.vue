<!-- packages/vue/src/components/NumberInput/NumberInput.vue -->
<script setup lang="ts">
import { computed, nextTick, ref, watchEffect } from "vue";
import { createNumberInput, type NumberInputInstance } from "@mild-ui/primitives/number-input";
import { formatNumber } from "@mild-ui/primitives/intl";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { ChevronDownIcon, ChevronUpIcon } from "../icons";
import type { NumberInputProps } from "../../types/value-input";

// A number field (`role="spinbutton"`, `v-model` of a number or `null`). Behaviour (the arrow /
// Page / Home / End keys, the buttons, clamping, reading and writing the text in `locale` with
// `@mild-ui/primitives/intl`, so "1.500" is fifteen hundred in id-ID) comes from
// `@mild-ui/primitives/number-input`, which owns the input's text. Attributes (`aria-label`,
// `placeholder`, `id`, `class`) go to the input.
defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<NumberInputProps>(), {
  modelValue: undefined,
  defaultValue: null,
  min: undefined,
  max: undefined,
  step: 1,
  largeStep: 10,
  locale: undefined,
  formatOptions: undefined,
  disabled: false,
  readOnly: false,
  invalid: false,
  size: "md",
  hideStepper: false,
  name: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number | null): void;
}>();

const state = useControllable<number | null>(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const root = ref<HTMLDivElement | null>(null);

function sync(instance: NumberInputInstance): void {
  instance.setOptions({
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    locale: props.locale,
    formatOptions: props.formatOptions,
    disabled: props.disabled,
    readOnly: props.readOnly,
  });
  instance.setValue(state.value.value);
}

// Bound to the wrapper: the input and the buttons are all there when the primitive starts.
const { instance } = useMachine(
  root,
  (element, options) =>
    createNumberInput({
      input: element.querySelector<HTMLInputElement>(".mild-number-input__field")!,
      increment: element.querySelector<HTMLElement>("[data-increment]"),
      decrement: element.querySelector<HTMLElement>("[data-decrement]"),
      ...options,
    }),
  () => ({
    value: state.value.value,
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    locale: props.locale,
    formatOptions: props.formatOptions,
    disabled: props.disabled,
    readOnly: props.readOnly,
    onChange: (value: number | null) => {
      state.set(value);
      void nextTick(() => instance.value && sync(instance.value));
    },
  }),
  undefined,
  () => props.hideStepper,
);
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });

const text = computed(() =>
  state.value.value === null
    ? ""
    : formatNumber(state.value.value, {
        ...(props.formatOptions ?? { maximumFractionDigits: 20 }),
        locale: props.locale,
      }),
);
// The first text only: after that the primitive owns the input's value (an attribute, so the
// server renders it and a re-render never writes over what the user is typing).
const initialText = text.value;
const atMax = computed(
  () => state.value.value !== null && props.max !== undefined && state.value.value >= props.max,
);
const atMin = computed(
  () => state.value.value !== null && props.min !== undefined && state.value.value <= props.min,
);
</script>

<template>
  <div
    ref="root"
    :class="['mild-number-input', `mild-number-input--${size}`]"
    :data-invalid="invalid ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <!-- The primitive owns the text and keeps the aria-value* up to date; rendered for the server. -->
    <input
      v-bind="$attrs"
      type="text"
      role="spinbutton"
      inputmode="decimal"
      autocomplete="off"
      :value.attr="initialText"
      :aria-valuenow="state.value.value ?? undefined"
      :aria-valuetext="state.value.value === null ? undefined : text"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-invalid="invalid ? 'true' : undefined"
      :disabled="disabled"
      :readonly="readOnly"
      class="mild-number-input__field"
    />
    <div v-if="!hideStepper" class="mild-number-input__stepper">
      <button
        type="button"
        data-increment=""
        tabindex="-1"
        aria-label="Increase"
        :aria-disabled="disabled || readOnly || atMax ? 'true' : undefined"
        class="mild-number-input__button"
      >
        <ChevronUpIcon />
      </button>
      <button
        type="button"
        data-decrement=""
        tabindex="-1"
        aria-label="Decrease"
        :aria-disabled="disabled || readOnly || atMin ? 'true' : undefined"
        class="mild-number-input__button"
      >
        <ChevronDownIcon />
      </button>
    </div>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value ?? ''" />
  </div>
</template>
