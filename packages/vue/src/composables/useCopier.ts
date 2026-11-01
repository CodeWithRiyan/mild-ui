import { onBeforeUnmount, ref, watch, type Ref } from "vue";
import { createCopier, type CopierInstance, type CopyStatus } from "@mild-ui/primitives/copy";

export interface UseCopierOptions {
  resetDelay: () => number | undefined;
  onCopy: (value: string) => void;
  onError: (error: Error) => void;
}

/** Clipboard copy with a status that returns to `idle` after `resetDelay`. */
export function useCopier(options: UseCopierOptions): {
  status: Ref<CopyStatus>;
  copy: (value: string) => Promise<boolean>;
} {
  const status = ref<CopyStatus>("idle");

  // Creating the copier touches no DOM, so it is safe during server rendering too.
  const build = (): CopierInstance =>
    createCopier({
      resetDelay: options.resetDelay(),
      onStatusChange: (next) => {
        status.value = next;
      },
      onCopy: options.onCopy,
      onError: options.onError,
    });
  let copier = build();

  watch(options.resetDelay, () => {
    copier.destroy();
    copier = build();
  });
  onBeforeUnmount(() => copier.destroy());

  return { status, copy: (value) => copier.copy(value) };
}
