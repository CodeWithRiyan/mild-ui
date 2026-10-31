import { computed, ref, type ComputedRef } from "vue";

interface OpenSource {
  open?: boolean;
  defaultOpen?: boolean;
}

/** Controlled (`open`) or uncontrolled (`defaultOpen`) open state; `setOpen` also notifies. */
export function useOpenState(
  props: OpenSource,
  notify: (open: boolean) => void,
): { open: ComputedRef<boolean>; setOpen: (next: boolean) => void } {
  const internal = ref(Boolean(props.defaultOpen));
  const isControlled = computed(() => props.open !== undefined);
  const open = computed(() => (isControlled.value ? Boolean(props.open) : internal.value));
  function setOpen(next: boolean): void {
    if (!isControlled.value) internal.value = next;
    notify(next);
  }
  return { open, setOpen };
}
