<!-- packages/vue/src/components/Menu/Menu.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, h, ref, type PropType } from "vue";
import { useId } from "../../composables/useId";
import { useOpenState } from "../../composables/useOpenState";
import { elementOf, onlyChild } from "../../utils/slotTrigger";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";
import type { PortalContainer } from "../../types/portal";
import Portal from "../Portal/Portal.vue";
import MenuSurface from "./MenuSurface.vue";

/**
 * A dropdown menu button (WAI-ARIA menu button + menu). Click, Enter, Space or Down Arrow on the
 * `trigger` slot's element opens it on the first item, Up Arrow on the last. Arrow keys move,
 * type-ahead jumps, Right Arrow opens a submenu, Escape closes one level, Tab closes the menu.
 * Choosing an item closes it and returns focus to the trigger.
 */
export default defineComponent({
  name: "MenuRoot",
  // Attributes (class, style) go on the menu, not on the trigger.
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    placement: { type: String as PropType<FloatingPlacement>, default: "bottom-start" },
    offset: { type: Number, default: 4 },
    size: { type: String as PropType<FloatingSize>, default: "md" },
    container: { type: [Object, String] as PropType<PortalContainer>, default: null },
    disabled: { type: Boolean, default: false },
    label: { type: String, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit, attrs }) {
    const menuId = `${useId()}-menu`;
    const { open, setOpen } = useOpenState(props, (next) => emit("update:open", next));
    const trigger = ref<HTMLElement | null>(null);
    let initialFocus: "first" | "last" = "first";
    const getTrigger = (): HTMLElement | null => trigger.value;

    return () => {
      const shown = open.value && !props.disabled;
      const child = onlyChild(slots.trigger?.() ?? [], "Menu");
      const node = cloneVNode(
        child,
        {
          "aria-haspopup": "menu",
          "aria-expanded": shown,
          "aria-controls": shown ? menuId : undefined,
          onClick: (event: Event) => {
            if (props.disabled || event.defaultPrevented) return;
            initialFocus = "first";
            setOpen(!open.value);
          },
          onKeydown: (event: KeyboardEvent) => {
            if (props.disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
            event.preventDefault();
            initialFocus = event.key === "ArrowUp" ? "last" : "first";
            setOpen(true);
          },
          ref: (value: unknown) => {
            trigger.value = elementOf(value as Element | null);
          },
        },
        true,
      );
      // Always a fragment, so the trigger keeps its element (and focus) as the menu comes and goes.
      return [
        node,
        shown
          ? h(Portal, { container: props.container }, () =>
              h(
                MenuSurface,
                {
                  ...attrs,
                  id: menuId,
                  size: props.size,
                  label: props.label,
                  placement: props.placement,
                  offset: props.offset,
                  initialFocus,
                  getReference: getTrigger,
                  getTrigger,
                  onClose: () => setOpen(false),
                },
                () => slots.default?.(),
              ),
            )
          : null,
      ];
    };
  },
});
</script>
