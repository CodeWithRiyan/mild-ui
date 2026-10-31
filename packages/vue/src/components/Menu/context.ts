import { inject, provide, type ComputedRef, type InjectionKey } from "vue";

export interface MenuRadioContext {
  value: ComputedRef<string | undefined>;
  select: (value: string) => void;
}

const RadioKey: InjectionKey<MenuRadioContext> = Symbol("mild-ui:menu-radio");

export function provideMenuRadio(context: MenuRadioContext): void {
  provide(RadioKey, context);
}

export function useMenuRadio(part: string): MenuRadioContext {
  const context = inject(RadioKey, null);
  if (!context) throw new Error(`<${part}> must be rendered inside <MenuRadioGroup>.`);
  return context;
}
