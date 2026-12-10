// packages/vue/src/composables/useControllable.ts
// Internal (not exported from the package): a value a parent may control with `v-model`.
import { computed, ref, type ComputedRef } from "vue";

export interface Controllable<T> {
  value: ComputedRef<T>;
  /** Sets the uncontrolled value (if uncontrolled) and reports the change. */
  set: (next: T) => void;
}

/**
 * `value` follows the prop when it is defined (controlled, `v-model`), else its own state,
 * which starts at `initial`. `set` reports every change through `emitChange`.
 */
export function useControllable<T>(
  prop: () => T | undefined,
  initial: T,
  emitChange: (next: T) => void,
): Controllable<T> {
  const internal = ref(initial) as { value: T };
  const value = computed(() => {
    const controlled = prop();
    return controlled === undefined ? internal.value : controlled;
  });
  return {
    value,
    set: (next) => {
      if (prop() === undefined) internal.value = next;
      emitChange(next);
    },
  };
}
