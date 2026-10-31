<!-- packages/vue/src/components/Rating/Rating.vue -->
<script setup lang="ts">
import { computed, ref, shallowRef } from "vue";
import { createRadioGroup } from "@mild-ui/primitives/radio-group";
import { useMachine } from "../../composables/useMachine";
import {
  defaultRatingItemLabel,
  defaultRatingValueLabel,
  ratingVariants,
} from "../../utils/rating";
import { StarIcon } from "../icons";
import type { RatingProps } from "../../types/rating";

const props = withDefaults(defineProps<RatingProps>(), {
  modelValue: undefined,
  defaultValue: 0,
  count: 5,
  size: "md",
  readOnly: false,
  disabled: false,
  invalid: false,
  name: undefined,
  getItemLabel: defaultRatingItemLabel,
  getValueLabel: defaultRatingValueLabel,
});

const emit = defineEmits<{
  /** `v-model` */
  (e: "update:modelValue", value: number): void;
  /** Fired when the user rates. */
  (e: "change", value: number): void;
}>();

/**
 * Star rating. Interactive ratings are a radio group (arrow keys move and select, one tab stop),
 * driven by `@mild-ui/primitives/radio-group`; a `readOnly` rating is a single `role="img"`.
 * Name the group with `aria-label` or `aria-labelledby`.
 */
const internal = ref(props.defaultValue);
const isControlled = computed(() => props.modelValue !== undefined);
const value = computed(() => {
  const raw = isControlled.value ? Number(props.modelValue) : internal.value;
  return Math.min(Math.max(Math.round(raw), 0), props.count);
});
const interactive = computed(() => !props.readOnly && !props.disabled);
const stars = computed(() => Array.from({ length: props.count }, (_, index) => index + 1));
const tabStop = computed(() => (value.value > 0 ? value.value : 1));

// Read-only and disabled ratings have no behaviour to attach: the machine only gets the element
// while the rating is interactive.
const target = shallowRef<HTMLDivElement | null>(null);
function bindElement(element: unknown): void {
  target.value = interactive.value && element instanceof HTMLDivElement ? element : null;
}

useMachine(
  target,
  (element: HTMLDivElement, options) => createRadioGroup({ element, ...options }),
  () => ({
    value: value.value > 0 ? String(value.value) : null,
    onChange: (next: string) => {
      if (!isControlled.value) internal.value = Number(next);
      emit("update:modelValue", Number(next));
      emit("change", Number(next));
    },
  }),
  (instance, options) => instance.setValue(options.value),
  () => props.count,
);
</script>

<template>
  <div
    :ref="bindElement"
    :class="ratingVariants({ size })"
    :role="readOnly ? 'img' : 'radiogroup'"
    :aria-label="readOnly ? getValueLabel(value, count) : undefined"
    :aria-invalid="invalid || undefined"
    :aria-disabled="disabled || undefined"
    :data-readonly="readOnly ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
  >
    <template v-for="star in stars" :key="star">
      <span
        v-if="readOnly"
        class="mild-rating__item"
        :data-filled="star <= value ? '' : undefined"
        aria-hidden="true"
      >
        <StarIcon />
      </span>
      <span
        v-else
        role="radio"
        class="mild-rating__item"
        :data-value="star"
        :aria-label="getItemLabel(star, count)"
        :aria-checked="star === value"
        :aria-disabled="disabled || undefined"
        :tabindex="interactive && star === tabStop ? 0 : -1"
        :data-filled="star <= value ? '' : undefined"
      >
        <StarIcon />
      </span>
    </template>
    <input v-if="name" type="hidden" :name="name" :value="value" />
  </div>
</template>
