// packages/react/src/internal/dataState.tsx
// The empty, loading and error states every data component shows in place of its content. Class
// names follow the component's BEM block: `<block>__message` and `<block>__retry`.
import * as React from "react";
import type { DataStateProps } from "../types";
import { Spinner } from "../components/Spinner";

export interface DataStateOptions extends DataStateProps {
  /** BEM block of the component, such as `"mild-stepper"`. */
  block: string;
  /** The content has nothing to show. */
  empty: boolean;
  emptyMessage: string;
}

/** The node that replaces the content, or null when the content should render. */
export function renderDataState(options: DataStateOptions): React.ReactNode {
  const {
    block,
    loading = false,
    loadingMessage = "Loading...",
    loadingState,
    error = false,
    errorMessage = "Something went wrong",
    retryLabel = "Try again",
    onRetry,
    errorState,
    empty,
    emptyMessage,
    emptyState,
  } = options;
  if (loading) return loadingState ?? <Spinner size="sm" label={loadingMessage} />;
  if (error) {
    return (
      errorState ?? (
        <div role="alert" className={`${block}__message`}>
          <span>{errorMessage}</span>
          {onRetry && (
            <button type="button" className={`${block}__retry`} onClick={onRetry}>
              {retryLabel}
            </button>
          )}
        </div>
      )
    );
  }
  if (!empty) return null;
  return emptyState ?? <p className={`${block}__message`}>{emptyMessage}</p>;
}
