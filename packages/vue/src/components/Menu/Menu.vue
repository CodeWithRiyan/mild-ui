<!-- packages/vue/src/components/Menu/Menu.vue -->
<script setup lang="ts">
import { provideMenuRoot } from "./context";
import type { MenuProps } from "../../types/overlay";

// A menu button's menu. `v-model:open`, or uncontrolled with `defaultOpen`. Keyboard per the
// WAI-ARIA menu button and menu patterns: Enter, Space and ArrowDown open it on the first item
// (ArrowUp on the last), arrows move and wrap, Home / End jump, typing finds items, Enter
// activates, Space toggles checkbox and radio items, ArrowRight and ArrowLeft open and close
// submenus, Escape closes, Tab leaves. Behaviour from `@mild-ui/primitives/menu`, bound by
// `MenuContent`; each item handles its own activation in its click handler.
const props = withDefaults(defineProps<MenuProps>(), {
  open: undefined,
  defaultOpen: false,
  placement: "bottom-start",
  loop: true,
});

const emit = defineEmits<{
  /** `v-model:open` */
  (e: "update:open", open: boolean): void;
}>();

provideMenuRoot("menu", props, (open) => emit("update:open", open));
</script>

<template>
  <slot />
</template>
