<!-- packages/vue/src/components/Menu/MenuSurface.vue -->
<script setup lang="ts">
import { ref } from "vue";
import { createMenu, type MenuCloseReason } from "@mild-ui/primitives/menu";
import { cn } from "../../utils/cn";
import { createFloatingLayer, positionSubmenu } from "../../utils/floating-layer";
import { useMachine } from "../../composables/useMachine";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";

// The floating `role="menu"` shared by Menu and ContextMenu. Keys, typeahead and submenus come
// from `@mild-ui/primitives/menu`; placement and outside presses from the positioner and the
// overlay stack. Escape is left to the menu so it can close a submenu before the whole menu.
const props = defineProps<{
  id?: string;
  size: FloatingSize;
  label?: string;
  placement: FloatingPlacement;
  offset: number;
  initialFocus: "first" | "last" | "menu";
  /** The element the menu is anchored to. */
  getReference: () => HTMLElement | null;
  /** The element focus returns to. */
  getTrigger: () => HTMLElement | null;
}>();

const emit = defineEmits<{ (e: "close", reason: MenuCloseReason | "outside"): void }>();
const element = ref<HTMLDivElement | null>(null);

useMachine(
  element,
  (el, options) => {
    const layer = createFloatingLayer(el, {
      getReference: options.getReference,
      placement: options.placement,
      offset: options.offset,
      closeOnEscape: false,
      closeOnOutsidePress: true,
      closeOnFocusOutside: false,
      onDismiss: () => options.onClose("outside"),
    });
    const menu = createMenu({
      menu: el,
      trigger: options.getTrigger(),
      initialFocus: options.initialFocus,
      onClose: options.onClose,
      positionSub: positionSubmenu,
    });
    return {
      destroy() {
        menu.destroy();
        layer.destroy();
      },
    };
  },
  () => ({
    getReference: props.getReference,
    getTrigger: props.getTrigger,
    onClose: (reason: MenuCloseReason | "outside") => emit("close", reason),
    placement: props.placement,
    offset: props.offset,
    initialFocus: props.initialFocus,
  }),
  undefined,
  () => [props.placement, props.offset],
);
</script>

<template>
  <div
    :id="id"
    ref="element"
    :aria-label="label"
    data-state="open"
    :class="cn('mild-menu', `mild-menu--${size}`)"
  >
    <slot />
  </div>
</template>
