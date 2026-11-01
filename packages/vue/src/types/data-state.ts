// Empty, loading and error states shared by the data components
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
  /** Called when the user clicks retry; the retry button shows only when it is given. */
  onRetry?: () => void;
}
