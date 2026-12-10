<!-- packages/vue/src/components/Rating/Rating.vue -->
<script setup lang="ts">
import { computed, nextTick, ref, watchEffect } from "vue";
import { createRadioGroup } from "@mild-ui/primitives/radio-group";
import { useMachine } from "../../composables/useMachine";
import { useControllable } from "../../composables/useControllable";
import { StarIcon } from "../icons";
import type { RatingProps } from "../../types/value-input";

// A rating out of `max` stars (5): a radio group (`v-model`). Behaviour (one tab stop, arrow keys
// that move and check, Space) comes from `@mild-ui/primitives/radio-group`. `readOnly` shows the
// value as an image ("Rated 3 out of 5") instead, not a control.
const props = withDefaults(defineProps<RatingProps>(), {
  modelValue: undefined,
  defaultValue: 0,
  max: 5,
  label: "Rating",
  readOnly: false,
  disabled: false,
  size: "md",
  name: undefined,
  getStarLabel: (value: number) => (value === 1 ? "1 star" : `${value} stars`),
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number): void;
}>();

const state = useControllable(
  () => props.modelValue,
  props.defaultValue,
  (next) => emit("update:modelValue", next),
);
const hovered = ref<number | null>(null);
const shown = computed(() => hovered.value ?? state.value.value);
const stars = computed(() => Array.from({ length: props.max }, (_, index) => index + 1));
const group = ref<HTMLDivElement | null>(null);

const { instance } = useMachine(
  group,
  (element, options) => createRadioGroup({ element, ...options }),
  () => ({
    value: state.value.value > 0 ? String(state.value.value) : null,
    onChange: (next: string) => {
      state.set(Number(next));
      // A parent that ignores the change re-renders nothing: sync back on the next tick.
      void nextTick(sync);
    },
  }),
);
function sync(): void {
  if (!instance.value) return;
  instance.value.refresh();
  instance.value.setValue(state.value.value > 0 ? String(state.value.value) : null);
}
watchEffect(sync, { flush: "post" });

const classes = computed(() => [
  "mild-rating",
  `mild-rating--${props.size}`,
  props.readOnly && "mild-rating--readonly",
]);
</script>

<template>
  <div
    v-if="readOnly"
    role="img"
    :aria-label="`Rated ${state.value.value} out of ${max}`"
    :class="classes"
  >
    <span
      v-for="star in stars"
      :key="star"
      class="mild-rating__star"
      :data-filled="star <= state.value.value ? '' : undefined"
      ><StarIcon
    /></span>
  </div>
  <div
    v-else
    ref="group"
    role="radiogroup"
    :aria-label="label"
    :aria-disabled="disabled ? 'true' : undefined"
    :class="classes"
    @mouseleave="hovered = null"
  >
    <!-- The primitive sets aria-checked and tabindex; rendered too for the server markup. -->
    <button
      v-for="star in stars"
      :key="star"
      type="button"
      role="radio"
      :aria-checked="star === state.value.value ? 'true' : 'false'"
      :tabindex="star === (state.value.value || 1) ? 0 : -1"
      :aria-label="getStarLabel(star)"
      :data-value="String(star)"
      :data-filled="star <= shown ? '' : undefined"
      :data-highlighted="hovered !== null && star <= hovered ? '' : undefined"
      :disabled="disabled"
      class="mild-rating__star"
      @mouseenter="hovered = star"
    >
      <StarIcon />
    </button>
    <input v-if="name !== undefined" type="hidden" :name="name" :value="state.value.value" />
  </div>
</template>
