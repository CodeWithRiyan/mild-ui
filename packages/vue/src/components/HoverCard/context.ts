// packages/vue/src/components/HoverCard/context.ts
import { inject, provide, type ComputedRef, type InjectionKey, type Ref } from "vue";
import type { FloatingPlacement } from "../../types/overlay";

export interface HoverCardContextValue {
  open: ComputedRef<boolean>;
  setOpen: (open: boolean) => void;
  trigger: Ref<HTMLElement | null>;
  openDelay: ComputedRef<number>;
  closeDelay: ComputedRef<number>;
  placement: ComputedRef<FloatingPlacement>;
}

const HoverCardKey: InjectionKey<HoverCardContextValue> = Symbol("mild-ui:hover-card");

export function provideHoverCard(context: HoverCardContextValue): void {
  provide(HoverCardKey, context);
}

export function useHoverCardContext(part: string): HoverCardContextValue {
  const context = inject(HoverCardKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <HoverCard>.`);
  return context;
}
