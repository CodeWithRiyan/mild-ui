// packages/vue/src/components/Popover/context.ts
import { inject, provide, type ComputedRef, type InjectionKey, type Ref } from "vue";
import type { FloatingPlacement } from "../../types/overlay";

export interface PopoverContextValue {
  open: ComputedRef<boolean>;
  setOpen: (open: boolean) => void;
  trigger: Ref<HTMLElement | null>;
  triggerId: string;
  contentId: string;
  placement: ComputedRef<FloatingPlacement>;
  trapFocus: ComputedRef<boolean>;
  closeOnEscape: ComputedRef<boolean>;
  closeOnOutsideClick: ComputedRef<boolean>;
}

const PopoverKey: InjectionKey<PopoverContextValue> = Symbol("mild-ui:popover");

export function providePopover(context: PopoverContextValue): void {
  provide(PopoverKey, context);
}

export function usePopoverContext(part: string): PopoverContextValue {
  const context = inject(PopoverKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <Popover>.`);
  return context;
}
