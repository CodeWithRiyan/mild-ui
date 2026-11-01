import * as React from "react";
import { createCopier, type CopierInstance, type CopyStatus } from "@mild-ui/primitives/copy";

export interface UseCopierOptions {
  resetDelay?: number;
  onCopy?: (value: string) => void;
  onError?: (error: Error) => void;
}

/** Clipboard copy with a status that returns to `idle` after `resetDelay`. */
export function useCopier(options: UseCopierOptions): {
  status: CopyStatus;
  copy: (value: string) => Promise<boolean>;
} {
  const { resetDelay } = options;
  const [status, setStatus] = React.useState<CopyStatus>("idle");
  const latest = React.useRef(options);
  latest.current = options;
  const copier = React.useRef<CopierInstance | null>(null);

  React.useEffect(() => {
    const instance = createCopier({
      resetDelay,
      onStatusChange: setStatus,
      onCopy: (value) => latest.current.onCopy?.(value),
      onError: (error) => latest.current.onError?.(error),
    });
    copier.current = instance;
    return () => {
      instance.destroy();
      copier.current = null;
    };
  }, [resetDelay]);

  const copy = React.useCallback(
    async (value: string) => (await copier.current?.copy(value)) ?? false,
    [],
  );
  return { status, copy };
}
