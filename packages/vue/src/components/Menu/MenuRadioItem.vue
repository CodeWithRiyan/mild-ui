<!-- packages/vue/src/components/Menu/MenuRadioItem.vue -->
<script setup lang="ts">
import { computed, inject } from "vue";
import { DotIcon } from "../icons";
import { MenuRadioGroupKey } from "./context";
import type { MenuRadioItemProps } from "../../types/overlay";

// A `menuitemradio` of a `MenuRadioGroup`: checks itself in place (Space, click).
const props = withDefaults(defineProps<MenuRadioItemProps>(), {
  disabled: false,
  textValue: undefined,
});

const emit = defineEmits<{
  (e: "click", event: MouseEvent): void;
}>();

const group = inject(MenuRadioGroupKey, null);
if (!group) throw new Error("<MenuRadioItem> must be rendered inside <MenuRadioGroup>.");
const checked = computed(() => group.value.value === props.value);

function onClick(event: MouseEvent): void {
  emit("click", event);
  if (!props.disabled && !event.defaultPrevented) group!.setValue(props.value);
}
</script>

<template>
  <div
    role="menuitemradio"
    tabindex="-1"
    :aria-checked="checked ? 'true' : 'false'"
    :aria-disabled="disabled ? 'true' : undefined"
    :data-text-value="textValue"
    class="mild-menu__item"
    @click="onClick"
  >
    <span class="mild-menu__indicator" aria-hidden="true"><DotIcon v-if="checked" /></span>
    <slot />
  </div>
</template>
