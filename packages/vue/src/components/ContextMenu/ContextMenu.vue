<!-- packages/vue/src/components/ContextMenu/ContextMenu.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, h, ref, type PropType } from "vue";
import { useOpenState } from "../../composables/useOpenState";
import { elementOf, onlyChild } from "../../utils/slotTrigger";
import type { FloatingSize } from "../../types/popover";
import type { PortalContainer } from "../../types/portal";
import Portal from "../Portal/Portal.vue";
import MenuSurface from "../Menu/MenuSurface.vue";

interface Point {
  x: number;
  y: number;
}

function isOpeningKey(event: KeyboardEvent): boolean {
  return event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey);
}

/**
 * A menu at the pointer. Right-click opens it where the pointer is; the keyboard opens it at the
 * `trigger` slot's region with Shift+F10 or the Menu key. The menu behaves like `Menu`: arrows,
 * type-ahead, submenus, Escape, and focus returns to the region when it closes.
 */
export default defineComponent({
  name: "ContextMenu",
  // Attributes (class, style) go on the menu, not on the region.
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    size: { type: String as PropType<FloatingSize>, default: "md" },
    container: { type: [Object, String] as PropType<PortalContainer>, default: null },
    disabled: { type: Boolean, default: false },
    label: { type: String, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit, attrs }) {
    const { open, setOpen } = useOpenState(props, (next) => emit("update:open", next));
    const point = ref<Point>({ x: 0, y: 0 });
    const trigger = ref<HTMLElement | null>(null);
    let anchor: HTMLElement | null = null;

    return () => {
      const shown = open.value && !props.disabled;
      const child = onlyChild(slots.trigger?.() ?? [], "ContextMenu");
      const node = cloneVNode(
        child,
        {
          tabindex: child.props?.tabindex ?? 0,
          onContextmenu: (event: MouseEvent) => {
            if (props.disabled) return;
            event.preventDefault();
            point.value = { x: event.clientX, y: event.clientY };
            setOpen(true);
          },
          onKeydown: (event: KeyboardEvent) => {
            if (props.disabled || !isOpeningKey(event)) return;
            event.preventDefault();
            const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
            point.value = { x: rect.left, y: rect.bottom };
            setOpen(true);
          },
          ref: (value: unknown) => {
            trigger.value = elementOf(value as Element | null);
          },
        },
        true,
      );
      const { x, y } = point.value;
      return [
        node,
        shown
          ? h(Portal, { container: props.container }, () => [
              // A new point remounts the menu (the key) so it is placed afresh.
              h("span", {
                key: `anchor-${x}:${y}`,
                ref: (value: unknown) => {
                  anchor = elementOf(value as Element | null);
                },
                "aria-hidden": "true",
                class: "mild-context-menu__anchor",
                style: { left: `${x}px`, top: `${y}px` },
              }),
              h(
                MenuSurface,
                {
                  ...attrs,
                  key: `menu-${x}:${y}`,
                  size: props.size,
                  label: props.label,
                  placement: "bottom-start",
                  offset: 0,
                  initialFocus: "first",
                  getReference: () => anchor,
                  getTrigger: () => trigger.value,
                  onClose: () => setOpen(false),
                },
                () => slots.default?.(),
              ),
            ])
          : null,
      ];
    };
  },
});
</script>
