<!-- packages/vue/src/components/Combobox/ComboboxPanel.vue -->
<script setup lang="ts">
import { onMounted, onUpdated, ref } from "vue";
import { cn } from "../../utils/cn";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useMachine } from "../../composables/useMachine";
import { CheckIcon } from "../icons";
import type { ComboboxOption } from "../../types/combobox";

// The floating list of a `Combobox`: placed under the field (as wide as it), on the overlay stack so
// Escape and presses outside close it, and re-reading its options after every render. Rendered by
// `Combobox` inside a `Portal`.
const props = defineProps<{
  listId: string;
  /** Id of the element that names the listbox (the input). */
  labelledBy: string;
  listLabel?: string;
  options: readonly ComboboxOption[];
  selectedValue: string | null;
  /** Selected values of a multi-select list; takes the place of `selectedValue`. */
  selectedValues?: readonly string[];
  busy: boolean;
  /** Message shown below the options (empty, loading, error), or `null`. */
  message: string | null;
  isError: boolean;
  getReference: () => HTMLElement | null;
  setList: (element: HTMLElement | null) => void;
  notifyRendered: () => void;
}>();

const isSelected = (value: string): boolean =>
  props.selectedValues ? props.selectedValues.includes(value) : value === props.selectedValue;

const emit = defineEmits<{ (e: "dismiss"): void }>();
const element = ref<HTMLDivElement | null>(null);

useMachine(
  element,
  (el, options) =>
    createFloatingLayer(el, {
      placement: "bottom-start",
      offset: 4,
      closeOnEscape: true,
      closeOnOutsidePress: true,
      closeOnFocusOutside: false,
      matchWidth: true,
      ...options,
    }),
  () => ({ getReference: props.getReference, onDismiss: () => emit("dismiss") }),
);

// The first render is when the list appears; later ones may change its options.
onMounted(props.notifyRendered);
onUpdated(props.notifyRendered);
</script>

<template>
  <div ref="element" class="mild-combobox__list" data-state="open">
    <div
      :id="listId"
      :ref="(el) => setList(el as HTMLElement | null)"
      role="listbox"
      :aria-label="listLabel"
      :aria-labelledby="listLabel ? undefined : labelledBy"
      :aria-multiselectable="selectedValues ? true : undefined"
      :aria-busy="busy || undefined"
    >
      <div
        v-for="option in options"
        :key="option.value"
        role="option"
        :data-value="option.value"
        :aria-selected="isSelected(option.value)"
        :aria-disabled="option.disabled || undefined"
        class="mild-combobox__option"
      >
        {{ option.label }}
        <CheckIcon v-if="isSelected(option.value)" />
      </div>
    </div>
    <div
      v-if="message"
      :class="cn('mild-combobox__status', isError && 'mild-combobox__status--error')"
    >
      {{ message }}
    </div>
  </div>
</template>
