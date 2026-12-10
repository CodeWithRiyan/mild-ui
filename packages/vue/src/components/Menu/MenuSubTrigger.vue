<!-- packages/vue/src/components/Menu/MenuSubTrigger.vue -->
<script setup lang="ts">
import { ChevronRightIcon } from "../icons";
import { useSubContext } from "./context";
import type { MenuSubTriggerProps } from "../../types/overlay";

// The item that opens a submenu (`aria-haspopup="menu"`): ArrowRight, Enter, Space, a click or
// a hover open it. The primitive keeps its `aria-expanded` up to date.
withDefaults(defineProps<MenuSubTriggerProps>(), { disabled: false, textValue: undefined });
const sub = useSubContext("MenuSubTrigger");
</script>

<template>
  <div
    :id="sub.triggerId"
    role="menuitem"
    tabindex="-1"
    aria-haspopup="menu"
    aria-expanded="false"
    :aria-controls="sub.contentId"
    :aria-disabled="disabled ? 'true' : undefined"
    :data-text-value="textValue"
    class="mild-menu__item mild-menu__sub-trigger"
  >
    <slot />
    <span class="mild-menu__chevron" aria-hidden="true"><ChevronRightIcon /></span>
  </div>
</template>
