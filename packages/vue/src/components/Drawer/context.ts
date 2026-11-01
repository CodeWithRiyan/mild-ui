import { inject, provide, type ComputedRef, type InjectionKey } from "vue";
import type { DrawerSide, DrawerSize } from "../../types/drawer";

export interface DrawerContextValue {
  side: ComputedRef<DrawerSide>;
  size: ComputedRef<DrawerSize>;
}

const DrawerKey: InjectionKey<DrawerContextValue> = Symbol("mild-ui:drawer");

export function provideDrawer(context: DrawerContextValue): void {
  provide(DrawerKey, context);
}

export function useDrawerContext(part: string): DrawerContextValue {
  const context = inject(DrawerKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <Drawer>.`);
  return context;
}
