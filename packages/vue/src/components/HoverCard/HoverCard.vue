<!-- packages/vue/src/components/HoverCard/HoverCard.vue -->
<script lang="ts">
import { cloneVNode, defineComponent, h, ref, type PropType } from "vue";
import { createHoverIntent } from "@mild-ui/primitives/popover";
import { useId } from "../../composables/useId";
import { useMachine } from "../../composables/useMachine";
import { useOpenState } from "../../composables/useOpenState";
import { elementOf, onlyChild } from "../../utils/slotTrigger";
import type { FloatingPlacement, FloatingSize } from "../../types/popover";
import type { PortalContainer } from "../../types/portal";
import Portal from "../Portal/Portal.vue";
import HoverCardPanel from "./HoverCardPanel.vue";

/**
 * Previews content for the `trigger` slot's element without a click. Opens after `openDelay` of
 * hover and at once on keyboard focus; stays open while the pointer is on the trigger or the
 * card, and closes after `closeDelay`, on Escape or on a press outside. The trigger is described
 * by the card (`aria-describedby`) while it shows.
 */
export default defineComponent({
  name: "HoverCard",
  // Attributes (class, style) go on the card, not on the trigger.
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    placement: { type: String as PropType<FloatingPlacement>, default: "bottom" },
    offset: { type: Number, default: 8 },
    size: { type: String as PropType<FloatingSize>, default: "md" },
    openDelay: { type: Number, default: 700 },
    closeDelay: { type: Number, default: 300 },
    container: { type: [Object, String] as PropType<PortalContainer>, default: null },
    disabled: { type: Boolean, default: false },
    label: { type: String, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit, attrs }) {
    const cardId = `${useId()}-hover-card`;
    const { open, setOpen } = useOpenState(props, (next) => emit("update:open", next));
    const trigger = ref<HTMLElement | null>(null);
    const getTrigger = (): HTMLElement | null => trigger.value;

    const intent = useMachine(
      trigger,
      (element, options) => createHoverIntent({ trigger: element, ...options }),
      () => ({
        openDelay: props.openDelay,
        closeDelay: props.closeDelay,
        onOpenChange: (next: boolean) => setOpen(next),
      }),
      // `setOpen` cancels a pending show/hide, so only push state that actually differs.
      (instance) => {
        if (instance.isOpen() !== open.value) instance.setOpen(open.value);
      },
      () => [props.openDelay, props.closeDelay],
    );
    const setContent = (content: HTMLElement | null): void =>
      intent.instance.value?.setContent(content);

    return () => {
      const child = onlyChild(slots.trigger?.() ?? [], "HoverCard");
      if (props.disabled) return child;
      const shown = open.value;
      const node = cloneVNode(
        child,
        {
          "aria-describedby": shown ? cardId : undefined,
          ref: (value: unknown) => {
            trigger.value = elementOf(value as Element | null);
          },
        },
        true,
      );
      // Always a fragment, so the trigger keeps its element as the card comes and goes.
      return [
        node,
        shown
          ? h(Portal, { container: props.container }, () =>
              h(
                HoverCardPanel,
                {
                  ...attrs,
                  id: cardId,
                  size: props.size,
                  label: props.label,
                  placement: props.placement,
                  offset: props.offset,
                  getTrigger,
                  onContent: setContent,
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
