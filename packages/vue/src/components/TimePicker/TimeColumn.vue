<!-- packages/vue/src/components/TimePicker/TimeColumn.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import { createListbox, type ListboxInstance } from "@mild-ui/primitives/listbox";
import { pad2 } from "@mild-ui/primitives/time-field";
import { useMachine } from "../../composables/useMachine";
import { useId } from "../../composables/useId";

// Internal: one list of the TimePicker's popover (the hours, or the minutes), an APG listbox
// (`@mild-ui/primitives/listbox`): arrows move, Enter or a click picks.
const props = defineProps<{
  label: string;
  values: number[];
  selected: number | null;
  isDisabled: (value: number) => boolean;
}>();

const emit = defineEmits<{
  (e: "pick", value: number): void;
  (e: "escape"): void;
}>();

const labelId = `${useId()}-label`;
const list = ref<HTMLUListElement | null>(null);
const selectedText = computed(() => (props.selected === null ? null : pad2(props.selected)));

function sync(instance: ListboxInstance): void {
  // The value first: an active option that became disabled falls back to the selected one.
  instance.setValue(selectedText.value);
  instance.refresh();
}

useMachine(
  list,
  (element, options) => createListbox({ element, ...options }),
  () => ({
    value: selectedText.value,
    selectionFollowsFocus: false,
    onChange: (value: string) => emit("pick", Number(value)),
    onEscape: () => emit("escape"),
  }),
  sync,
);

defineExpose({ focus: () => list.value?.focus(), element: list });
</script>

<template>
  <div class="mild-time-picker__column">
    <div :id="labelId" class="mild-time-picker__column-label">{{ label }}</div>
    <ul
      ref="list"
      role="listbox"
      tabindex="0"
      :aria-labelledby="labelId"
      class="mild-time-picker__list"
    >
      <li
        v-for="value in values"
        :key="value"
        role="option"
        :data-value="pad2(value)"
        :aria-selected="value === selected ? 'true' : 'false'"
        :aria-disabled="isDisabled(value) ? 'true' : undefined"
        class="mild-time-picker__option"
      >
        {{ pad2(value) }}
      </li>
    </ul>
  </div>
</template>
