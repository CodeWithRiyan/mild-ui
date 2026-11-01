/** Default live-region text for a non-empty result list ("3 results available"). */
export function formatResultCount(count: number): string {
  return count === 1 ? "1 result available" : `${count} results available`;
}
