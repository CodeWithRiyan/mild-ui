<!-- packages/vue/src/components/Popover/Popover.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, h, ref, type PropType } from "vue";
import { useId } from "../../composables/useId";
import { useOpenState } from "../../composables/useOpenState";
import { elementOf, onlyChild } from "../../utils/slotTrigger";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";
import type { PortalContainer } from "../../types/portal";
import Portal from "../Portal/Portal.vue";
import PopoverPanel from "./PopoverPanel.vue";

/**
 * Anchors a panel to a trigger. The `trigger` slot's single element toggles it; Escape, a press
 * outside, or tabbing out closes it and returns focus to the trigger. The panel flips to the
 * opposite side and shifts along the edge so it stays in view. Controlled through
 * `v-model:open`, or uncontrolled with `defaultOpen`.
 *
 * A render function rather than a template: the trigger is the slot's single child, cloned with
 * the ARIA attributes, a click handler and a ref so the panel can be anchored to it.
 */
export default defineComponent({
  name: "Popover",
  // Attributes (class, style) go on the panel, not on the trigger.
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    placement: { type: String as PropType<FloatingPlacement>, default: "bottom" },
    offset: { type: Number, default: 8 },
    size: { type: String as PropType<FloatingSize>, default: "md" },
    container: { type: [Object, String] as PropType<PortalContainer>, default: null },
    disabled: { type: Boolean, default: false },
    closeOnEscape: { type: Boolean, default: true },
    closeOnOutsidePress: { type: Boolean, default: true },
    label: { type: String, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit, attrs }) {
    const panelId = `${useId()}-popover`;
    const { open, setOpen } = useOpenState(props, (next) => emit("update:open", next));
    const trigger = ref<HTMLElement | null>(null);
    const getTrigger = (): HTMLElement | null => trigger.value;

    return () => {
      const shown = open.value && !props.disabled;
      const child = onlyChild(slots.trigger?.() ?? [], "Popover");
      const node = cloneVNode(
        child,
        {
          "aria-haspopup": "dialog",
          "aria-expanded": shown,
          "aria-controls": shown ? panelId : undefined,
          onClick: (event: Event) => {
            if (!props.disabled && !event.defaultPrevented) setOpen(!open.value);
          },
          ref: (value: unknown) => {
            trigger.value = elementOf(value as Element | null);
          },
        },
        true,
      );
      // Always a fragment, so the trigger keeps its element (and focus) as the panel comes and goes.
      return [
        node,
        shown
          ? h(Portal, { container: props.container }, () =>
              h(
                PopoverPanel,
                {
                  ...attrs,
                  id: panelId,
                  size: props.size,
                  label: props.label,
                  placement: props.placement,
                  offset: props.offset,
                  closeOnEscape: props.closeOnEscape,
                  closeOnOutsidePress: props.closeOnOutsidePress,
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
