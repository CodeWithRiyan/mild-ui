import { computed, ref, type ComputedRef } from "vue";

/**
 * Controlled (`value()` returns something other than `undefined`, `null` included) or uncontrolled state;
 * `set` also notifies `onChange`.
 */
export function useControllableState<T>(
  value: () => T | undefined,
  defaultValue: T,
  onChange: (next: T) => void,
): { state: ComputedRef<T>; set: (next: T) => void } {
  const internal = ref(defaultValue) as { value: T };
  const state = computed<T>(() => {
    const controlled = value();
    return controlled === undefined ? internal.value : controlled;
  });
  function set(next: T): void {
    if (value() === undefined) internal.value = next;
    onChange(next);
  }
  return { state, set };
}
