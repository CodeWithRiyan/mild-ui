<!-- packages/vue/src/components/Combobox/ComboboxList.vue -->
<script setup lang="ts" generic="T extends ListOption">
import { computed } from "vue";
import { groupOptions, type ListOption } from "./shared";

// Internal: the listbox of a Combobox, a MultiSelect or a CommandPalette, with its options
// grouped. The keyboard and aria-activedescendant are `@mild-ui/primitives/combobox`'s (bound by
// the component around it); this only renders. The `option` slot renders an option's content.
const props = defineProps<{
  /** The block the classes are named after: "mild-combobox", "mild-command-palette". */
  block: string;
  id: string;
  label: string;
  /** Only the options to show (already filtered). */
  options: readonly T[];
  /** Every option, for stable ids (an option keeps its id while the list is filtered). */
  allOptions: readonly T[];
  isSelected: (value: string) => boolean;
  multiselectable?: boolean;
  ui?: { listbox?: string; group?: string; option?: string };
}>();

defineSlots<{ option?: (props: { option: T }) => unknown }>();

const groups = computed(() => groupOptions(props.options));
const optionId = (option: T) =>
  `${props.id}-option-${props.allOptions.findIndex((entry) => entry.value === option.value)}`;
</script>

<template>
  <div
    :id="id"
    role="listbox"
    :aria-label="label"
    :aria-multiselectable="multiselectable ? 'true' : undefined"
    :class="[`${block}__listbox`, ui?.listbox]"
  >
    <template v-for="(entry, index) in groups" :key="entry.group ?? ''">
      <template v-if="entry.group === null">
        <div
          v-for="option in entry.options"
          :id="optionId(option)"
          :key="option.value"
          role="option"
          :data-value="option.value"
          :aria-selected="isSelected(option.value) ? 'true' : 'false'"
          :aria-disabled="option.disabled ? 'true' : undefined"
          :class="[`${block}__option`, ui?.option]"
        >
          <slot name="option" :option="option">{{ option.label }}</slot>
        </div>
      </template>
      <div
        v-else
        role="group"
        :aria-labelledby="`${id}-group-${index}`"
        :class="[`${block}__group`, ui?.group]"
      >
        <div :id="`${id}-group-${index}`" :class="`${block}__group-label`">{{ entry.group }}</div>
        <div
          v-for="option in entry.options"
          :id="optionId(option)"
          :key="option.value"
          role="option"
          :data-value="option.value"
          :aria-selected="isSelected(option.value) ? 'true' : 'false'"
          :aria-disabled="option.disabled ? 'true' : undefined"
          :class="[`${block}__option`, ui?.option]"
        >
          <slot name="option" :option="option">{{ option.label }}</slot>
        </div>
      </div>
    </template>
  </div>
</template>
