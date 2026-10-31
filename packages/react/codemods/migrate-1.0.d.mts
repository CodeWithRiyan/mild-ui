export interface TransformResult {
  output: string;
  /** Human-readable list of the rewrites that were applied. */
  changes: string[];
  /** Spots the codemod found but left for you to check. */
  manual: string[];
}

export function transformSource(source: string, fileName: string): TransformResult;
