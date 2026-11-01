// Empty, loading and error states shared by the data components
import type * as React from "react";

export interface DataStateProps {
  /** Announces the component as busy and shows the loading state instead of the content. */
  loading?: boolean;
  /** Default `"Loading..."`. */
  loadingMessage?: string;
  /** Shows the error state instead of the content. */
  error?: boolean;
  /** Default `"Something went wrong"`. */
  errorMessage?: string;
  /** Default `"Try again"`. */
  retryLabel?: string;
  /** Shows a retry button in the error state. */
  onRetry?: () => void;
  /** Replaces the empty message. */
  emptyState?: React.ReactNode;
  /** Replaces the loading spinner. */
  loadingState?: React.ReactNode;
  /** Replaces the error message and retry button. */
  errorState?: React.ReactNode;
}
