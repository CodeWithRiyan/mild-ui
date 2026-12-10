// packages/vue/src/components/Drawer/context.ts
import { inject, provide, type ComputedRef, type InjectionKey } from "vue";
import type { DrawerSide, DrawerSize } from "../../types/composite";

export interface DrawerContextValue {
  side: ComputedRef<DrawerSide>;
  size: ComputedRef<DrawerSize>;
}

const DrawerKey: InjectionKey<DrawerContextValue> = Symbol("mild-ui:drawer");

export function provideDrawer(context: DrawerContextValue): void {
  provide(DrawerKey, context);
}

export function useDrawerContext(): DrawerContextValue | null {
  return inject(DrawerKey, null);
}
