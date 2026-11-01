/**
 * Validation for a file picker: which of the chosen files are allowed, and why the others are not.
 *
 * Works on anything shaped like a `File` (`name`, `type`, `size`), so it runs without a DOM.
 * `accept` follows the `<input accept>` syntax: MIME types, `type/*` wildcards and `.ext`
 * extensions, comma separated. No framework, no dependencies.
 */

export interface FileLike {
  name: string;
  type: string;
  size: number;
}

export interface FileRule {
  /** `<input accept>` syntax, e.g. `"image/*,.pdf"`. Default: anything. */
  accept?: string;
  /** Largest file in bytes. Default: no limit. */
  maxSize?: number;
  /** Most files held at once, counting `existingCount`. Default: no limit. */
  maxFiles?: number;
  /** Allow more than one file. Default `true`. */
  multiple?: boolean;
}

export type FileRejectionCode = "type" | "size" | "count";

export interface FileRejection<T extends FileLike = FileLike> {
  file: T;
  code: FileRejectionCode;
}

export interface FileValidation<T extends FileLike = FileLike> {
  accepted: T[];
  rejected: FileRejection<T>[];
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const;
const BYTES_PER_UNIT = 1024;

function acceptTokens(accept: string | undefined): string[] {
  return (accept ?? "")
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token !== "");
}

function matchesToken(file: FileLike, token: string): boolean {
  if (token.startsWith(".")) return file.name.toLowerCase().endsWith(token);
  if (token.endsWith("/*")) return file.type.toLowerCase().startsWith(token.slice(0, -1));
  return file.type.toLowerCase() === token;
}

/** Whether the file's type or extension is listed by an `<input accept>` string. */
export function matchesAccept(file: FileLike, accept: string | undefined): boolean {
  const tokens = acceptTokens(accept);
  if (tokens.length === 0) return true;
  return tokens.some((token) => matchesToken(file, token));
}

function codeFor(file: FileLike, rule: FileRule, held: number): FileRejectionCode | null {
  if (!matchesAccept(file, rule.accept)) return "type";
  if (rule.maxSize !== undefined && file.size > rule.maxSize) return "size";
  const limit = rule.multiple === false ? 1 : rule.maxFiles;
  if (limit !== undefined && held >= limit) return "count";
  return null;
}

/**
 * Splits the chosen files into the accepted and the rejected. A file is checked for type first,
 * then size, then the count limit; `existingCount` is how many files are held already.
 */
export function validateFiles<T extends FileLike>(
  files: readonly T[],
  rule: FileRule = {},
  existingCount = 0,
): FileValidation<T> {
  const accepted: T[] = [];
  const rejected: FileRejection<T>[] = [];
  for (const file of files) {
    const code = codeFor(file, rule, existingCount + accepted.length);
    if (code) rejected.push({ file, code });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** Human size such as `1.5 KB`, with the number formatted for `locale`. */
export function formatFileSize(bytes: number, locale?: string): string {
  const size = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  const exponent = Math.min(
    Math.floor(Math.log(Math.max(size, 1)) / Math.log(BYTES_PER_UNIT)),
    BYTE_UNITS.length - 1,
  );
  const scaled = size / BYTES_PER_UNIT ** exponent;
  const text = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(scaled);
  return `${text} ${BYTE_UNITS[exponent]}`;
}
