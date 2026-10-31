<!-- packages/vue/src/components/NumberInput/NumberInput.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { formatNumber, isNumberDraft, parseNumber } from "@mild-ui/primitives/i18n";
import { createNumberInput } from "@mild-ui/primitives/number-input";
import { useMachine } from "../../composables/useMachine";
import { cn } from "../../utils/cn";
import { inputVariants } from "../../utils/input";
import { numberInputVariants } from "../../utils/number-input";
import { ArrowDownIcon, ArrowUpIcon } from "../icons";
import type { NumberInputProps } from "../../types/number-input";

// Attributes (class, data-*) go on the wrapper; the field takes the accessible name and id.
const props = withDefaults(defineProps<NumberInputProps>(), {
  modelValue: undefined,
  defaultValue: null,
  min: undefined,
  max: undefined,
  step: 1,
  largeStep: undefined,
  locale: "en-US",
  formatOptions: undefined,
  allowDecimal: true,
  size: "md",
  invalid: false,
  disabled: false,
  readonly: false,
  showControls: true,
  incrementLabel: "Increase",
  decrementLabel: "Decrease",
  name: undefined,
  id: undefined,
  placeholder: undefined,
  ariaLabel: undefined,
  ariaLabelledby: undefined,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number | null): void;
  /** Fired when the user changes the number by typing, stepping or leaving the field. */
  (e: "change", value: number | null): void;
}>();

/**
 * Locale-aware number field: a `role="spinbutton"` text input that rejects non-numeric typing,
 * steps with the arrow keys (and PageUp/PageDown, Home/End) and shows the value formatted for
 * `locale` ("1,234.5" in en-US, "1.234,5" in id-ID). Behaviour comes from
 * `@mild-ui/primitives/number-input`; formatting and parsing from `@mild-ui/primitives/i18n`.
 * The value is clamped to `min`/`max` and reformatted when the field loses focus.
 */
const field = ref<HTMLInputElement | null>(null);
const internal = ref<number | null>(props.defaultValue);
const isControlled = computed(() => props.modelValue !== undefined);
const value = computed(() => (isControlled.value ? (props.modelValue ?? null) : internal.value));

// Recomputed only when the locale or options change, so the primitive does not rewrite the
// text the user is typing on every render.
const text = computed(() => ({
  format: (number: number) => formatNumber(number, props.locale, props.formatOptions),
  parse: (typed: string) => parseNumber(typed, props.locale),
  isDraft: (typed: string) =>
    isNumberDraft(typed, props.locale, {
      allowDecimal: props.allowDecimal,
      allowNegative: props.min === undefined || props.min < 0,
    }),
}));

const machine = useMachine(
  field,
  (element: HTMLInputElement, options) => createNumberInput({ element, ...options }),
  () => ({
    value: value.value,
    min: props.min,
    max: props.max,
    step: props.step,
    largeStep: props.largeStep,
    disabled: props.disabled,
    readOnly: props.readonly,
    inputMode: props.allowDecimal ? ("decimal" as const) : ("numeric" as const),
    ...text.value,
    onChange: (next: number | null) => {
      if (!isControlled.value) internal.value = next;
      emit("update:modelValue", next);
      emit("change", next);
    },
  }),
  (instance, options) => {
    const { value: nextValue, onChange: _onChange, ...settings } = options;
    instance.setOptions(settings);
    instance.setValue(nextValue);
  },
);

const initialText = value.value === null ? "" : text.value.format(value.value);
const atMax = computed(() => props.max !== undefined && (value.value ?? 0) >= props.max);
const atMin = computed(() => props.min !== undefined && (value.value ?? 0) <= props.min);
const fieldClasses = computed(() =>
  cn(
    inputVariants({
      size: props.size,
      error: props.invalid,
      disabled: props.disabled,
      readonly: props.readonly,
    }),
    "mild-number-input__field",
  ),
);
</script>

<template>
  <div :class="numberInputVariants({ showControls })">
    <input
      :id="id"
      ref="field"
      type="text"
      role="spinbutton"
      autocomplete="off"
      :spellcheck="false"
      :disabled="disabled"
      :readonly="readonly"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-invalid="invalid || undefined"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="value ?? undefined"
      :value.attr="initialText"
      :class="fieldClasses"
    />
    <div v-if="showControls" class="mild-number-input__controls">
      <button
        type="button"
        tabindex="-1"
        class="mild-number-input__button"
        :aria-label="incrementLabel"
        :disabled="disabled || readonly || atMax"
        @mousedown.prevent
        @click="machine.instance.value?.stepBy(1)"
      >
        <ArrowUpIcon />
      </button>
      <button
        type="button"
        tabindex="-1"
        class="mild-number-input__button"
        :aria-label="decrementLabel"
        :disabled="disabled || readonly || atMin"
        @mousedown.prevent
        @click="machine.instance.value?.stepBy(-1)"
      >
        <ArrowDownIcon />
      </button>
    </div>
    <input v-if="name" type="hidden" :name="name" :value="value ?? ''" />
  </div>
</template>
