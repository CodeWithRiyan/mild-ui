// packages/vue/src/components/Menu/context.ts
// Shared by Menu and ContextMenu.
import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from "vue";
import { useId } from "../../composables/useId";
import { useControllable } from "../../composables/useControllable";
import type { FloatingPlacement } from "../../types/overlay";

export interface MenuContextValue {
  kind: "menu" | "context";
  open: ComputedRef<boolean>;
  setOpen: (open: boolean) => void;
  /** The menu button (Menu). */
  trigger: Ref<HTMLElement | null>;
  /** The area that opens the menu on right click (ContextMenu). */
  area: Ref<HTMLElement | null>;
  triggerId: string;
  contentId: string;
  placement: ComputedRef<FloatingPlacement>;
  loop: ComputedRef<boolean>;
}

const MenuKey: InjectionKey<MenuContextValue> = Symbol("mild-ui:menu");

/** Provides the root context of a Menu or a ContextMenu. */
export function provideMenuRoot(
  kind: MenuContextValue["kind"],
  props: { open?: boolean; defaultOpen: boolean; placement?: FloatingPlacement; loop?: boolean },
  emitOpen: (open: boolean) => void,
): MenuContextValue {
  const state = useControllable(() => props.open, props.defaultOpen, emitOpen);
  const id = useId();
  const context: MenuContextValue = {
    kind,
    open: state.value,
    setOpen: state.set,
    trigger: ref(null),
    area: ref(null),
    triggerId: `${id}-trigger`,
    contentId: `${id}-content`,
    placement: computed(() => props.placement ?? "bottom-start"),
    loop: computed(() => props.loop ?? true),
  };
  provide(MenuKey, context);
  return context;
}

export function useMenuContext(part: string): MenuContextValue {
  const context = inject(MenuKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <Menu> or <ContextMenu>.`);
  return context;
}

export interface RadioGroupContextValue {
  value: ComputedRef<string | null>;
  setValue: (value: string) => void;
}

export const MenuRadioGroupKey: InjectionKey<RadioGroupContextValue> = Symbol(
  "mild-ui:menu-radio-group",
);

export interface SubContextValue {
  triggerId: string;
  contentId: string;
}

export const MenuSubKey: InjectionKey<SubContextValue> = Symbol("mild-ui:menu-sub");

export function useSubContext(part: string): SubContextValue {
  const context = inject(MenuSubKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <MenuSub>.`);
  return context;
}
