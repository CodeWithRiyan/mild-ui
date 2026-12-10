<!-- packages/vue/src/components/Tooltip/Tooltip.vue -->
<script lang="ts">
import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  mergeProps,
  ref,
  type ComponentPublicInstance,
  type PropType,
} from "vue";
import { createTooltip } from "@mild-ui/primitives/tooltip";
import { cn } from "../../utils/cn";
import { useMachine } from "../../composables/useMachine";
import { useId } from "../../composables/useId";
import { elementOf, onlyChild } from "../../utils/only-child";
import type { TooltipPlacement } from "../../types/tooltip";

/**
 * Describes its child with a small bubble (`role="tooltip"`, linked through
 * `aria-describedby`). Shows on hover after a delay and on keyboard focus at once; hides on
 * leave, blur, Escape or a click outside. The bubble stays in the DOM so the description is
 * always available. It opens on `placement`'s side, or the opposite one when that has no room.
 *
 * Behaviour comes from `@mild-ui/primitives/tooltip`: an open tooltip is an overlay on the
 * shared stack (inside a dialog, Escape hides the tooltip first), and the primitive places the
 * bubble with the positioner once it is rendered visible.
 *
 * A render function rather than a template: the trigger is the slot's single child, cloned
 * with a ref so the primitive can be bound to it.
 */
export default defineComponent({
  name: "Tooltip",
  // Attributes (class, style) go on the bubble, not the anchor around the trigger.
  inheritAttrs: false,
  props: {
    label: { type: String, default: undefined },
    placement: { type: String as PropType<TooltipPlacement>, default: "top" },
    openDelay: { type: Number, default: 300 },
    closeDelay: { type: Number, default: 100 },
    disabled: { type: Boolean, default: false },
    multiline: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const tooltipId = props.id ?? `${useId()}-tooltip`;
    const open = ref(false);
    const trigger = ref<HTMLElement | null>(null);
    const bubble = ref<HTMLElement | null>(null);

    // The machine is bound to the bubble (rendered after the child, so the trigger ref is set).
    useMachine(
      bubble,
      (element, options) =>
        createTooltip({ trigger: trigger.value ?? element, tooltip: element, ...options }),
      () => ({
        openDelay: props.openDelay,
        closeDelay: props.closeDelay,
        placement: props.placement,
        onOpenChange: (next: boolean) => {
          open.value = next;
        },
      }),
      // `setOpen` cancels a pending show/hide, so only push state that actually differs. Sync
      // runs after the DOM is patched, when the bubble's `hidden` matches `open`: that is when
      // it can be measured and placed.
      (instance, options) => {
        if (instance.isOpen() !== open.value) instance.setOpen(open.value);
        instance.setPlacement(options.placement);
        instance.update();
      },
      () => [props.openDelay, props.closeDelay],
    );

    function setTrigger(value: Element | ComponentPublicInstance | null): void {
      trigger.value = elementOf(value);
    }

    const classes = computed(() =>
      cn(
        "mild-tooltip",
        `mild-tooltip--${props.placement}`,
        props.multiline && "mild-tooltip--multiline",
      ),
    );

    return () => {
      const child = onlyChild(slots.default?.() ?? [], "Tooltip");
      if (props.disabled) return child;
      return h("span", { class: "mild-tooltip-anchor" }, [
        cloneVNode(child, { ref: setTrigger }, true),
        h(
          "span",
          mergeProps(
            {
              ref: bubble,
              id: tooltipId,
              role: "tooltip",
              hidden: !open.value,
              "data-state": open.value ? "open" : "closed",
              "data-placement": props.placement,
              class: classes.value,
            },
            attrs,
          ),
          slots.label ? slots.label() : props.label,
        ),
      ]);
    };
  },
});
</script>
