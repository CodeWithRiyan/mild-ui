<!-- packages/vue/src/components/Menu/MenuCheckboxItem.vue -->
<script setup lang="ts">
import { useControllable } from "../../composables/useControllable";
import { CheckIcon } from "../icons";
import type { MenuCheckboxItemProps } from "../../types/overlay";

// A `menuitemcheckbox` (`v-model:checked`): toggles in place (Space, click); Enter toggles and
// closes the menu.
const props = withDefaults(defineProps<MenuCheckboxItemProps>(), {
  checked: undefined,
  defaultChecked: false,
  disabled: false,
  textValue: undefined,
});

const emit = defineEmits<{
  /** `v-model:checked` */
  (e: "update:checked", checked: boolean): void;
  (e: "click", event: MouseEvent): void;
}>();

const state = useControllable(
  () => props.checked,
  props.defaultChecked,
  (next) => emit("update:checked", next),
);

function onClick(event: MouseEvent): void {
  emit("click", event);
  if (!props.disabled && !event.defaultPrevented) state.set(!state.value.value);
}
</script>

<template>
  <div
    role="menuitemcheckbox"
    tabindex="-1"
    :aria-checked="state.value.value ? 'true' : 'false'"
    :aria-disabled="disabled ? 'true' : undefined"
    :data-text-value="textValue"
    class="mild-menu__item"
    @click="onClick"
  >
    <span class="mild-menu__indicator" aria-hidden="true"
      ><CheckIcon v-if="state.value.value"
    /></span>
    <slot />
  </div>
</template>
