<!-- packages/vue/src/components/PinInput/PinInput.vue -->
<script setup lang="ts">
import { nextTick, onMounted, ref, watchEffect } from "vue";
import { createPinInput, type PinInputInstance } from "@mild-ui/primitives/pin-input";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import type { PinInputProps } from "../../types/value-input";

// A code of `length` characters (4), one box each, in a group named by `label` (`v-model`).
// Behaviour (typing moves forward, Backspace on an empty box goes back, paste and autofill
// spread the code, one-time-code autocomplete, the numeric keyboard) comes from
// `@mild-ui/primitives/pin-input`, which owns the boxes' text. Emits `complete` with the code
// once every box is filled.
const props = withDefaults(defineProps<PinInputProps>(), {
  modelValue: undefined,
  defaultValue: "",
  length: 4,
  type: "numeric",
  mask: false,
  label: "Verification code",
  placeholder: undefined,
  disabled: false,
  invalid: false,
  size: "md",
  name: undefined,
  autoFocus: false,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: string): void;
  (e: "complete", value: string): void;
}>();

const state = useControllable(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const group = ref<HTMLDivElement | null>(null);
// The first code only: after that the primitive owns the boxes' values and data-filled
// (attributes, so the server renders them and a re-render never writes over the boxes).
const initialChars = Array.from(state.value.value);
const noun = () => (props.type === "numeric" ? "Digit" : "Character");

function sync(instance: PinInputInstance): void {
  instance.setDisabled(props.disabled);
  instance.setValue(state.value.value);
}

const { instance } = useMachine(
  group,
  (element, options) => createPinInput({ element, ...options }),
  () => ({
    value: state.value.value,
    type: props.type,
    disabled: props.disabled,
    onChange: (value: string) => {
      state.set(value);
      void nextTick(() => instance.value && sync(instance.value));
    },
    onComplete: (value: string) => emit("complete", value),
  }),
  undefined,
  () => [props.length, props.type],
);
watchEffect(() => instance.value && sync(instance.value), { flush: "post" });

onMounted(() => {
  // After the mount has settled (a host may still move the new DOM into place).
  if (props.autoFocus) void nextTick(() => instance.value?.focus());
});
</script>

<template>
  <div
    ref="group"
    role="group"
    :aria-label="label"
    :data-invalid="invalid ? '' : undefined"
    :class="['mild-pin-input', `mild-pin-input--${size}`]"
  >
    <!-- The primitive owns the boxes' text; the attributes are rendered for the server too. -->
    <input
      v-for="index in length"
      :key="index"
      :type="mask ? 'password' : 'text'"
      :inputmode="type === 'numeric' ? 'numeric' : 'text'"
      autocomplete="one-time-code"
      :aria-label="`${noun()} ${index} of ${length}`"
      :aria-invalid="invalid ? 'true' : undefined"
      :value.attr="initialChars[index - 1] ?? ''"
      :data-filled="initialChars[index - 1] ? '' : undefined"
      :placeholder="placeholder"
      :disabled="disabled"
      class="mild-pin-input__field"
    />
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value" />
  </div>
</template>
