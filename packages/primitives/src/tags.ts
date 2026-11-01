/**
 * Pure helpers for a list of text tokens: what TagsInput and MultiSelect do to their values.
 *
 * Every function returns a new array and leaves its input alone. No framework, no dependencies.
 */

export type TokenRejectionReason = "duplicate" | "max" | "invalid";

export interface TokenRejection {
  token: string;
  reason: TokenRejectionReason;
}

export interface AddTokensOptions {
  /** Keep a token that is already in the list. Default `false`. */
  allowDuplicates?: boolean;
  /** Most tokens the list may hold. Default: no limit. */
  max?: number;
  /** Return `false` to refuse a token. */
  validate?: (token: string) => boolean;
}

export interface AddTokensResult {
  values: string[];
  rejected: TokenRejection[];
}

/** Splits `text` on any of the separators, trims each piece and drops the empty ones. */
export function splitTokens(text: string, separators: readonly string[]): string[] {
  let pieces = [text];
  for (const separator of separators) pieces = pieces.flatMap((piece) => piece.split(separator));
  return pieces.map((piece) => piece.trim()).filter((piece) => piece !== "");
}

function rejectionFor(
  values: readonly string[],
  token: string,
  options: AddTokensOptions,
): TokenRejectionReason | null {
  if (options.max !== undefined && values.length >= options.max) return "max";
  if (!options.allowDuplicates && values.includes(token)) return "duplicate";
  if (options.validate && !options.validate(token)) return "invalid";
  return null;
}

/** Appends the incoming tokens that pass the options; reports the ones that did not. Blank tokens are skipped silently. */
export function addTokens(
  values: readonly string[],
  incoming: readonly string[],
  options: AddTokensOptions = {},
): AddTokensResult {
  const next = [...values];
  const rejected: TokenRejection[] = [];
  for (const raw of incoming) {
    const token = raw.trim();
    if (token === "") continue;
    const reason = rejectionFor(next, token, options);
    if (reason) rejected.push({ token, reason });
    else next.push(token);
  }
  return { values: next, rejected };
}

/** The list without its last token (what Backspace does in an empty field). */
export function removeLastToken(values: readonly string[]): string[] {
  return values.slice(0, -1);
}

/** The list without the token at `index`; an index out of range changes nothing. */
export function removeTokenAt(values: readonly string[], index: number): string[] {
  if (index < 0 || index >= values.length) return [...values];
  return values.filter((_, position) => position !== index);
}

/** Removes `token` when present, otherwise adds it unless the list already holds `max`. */
export function toggleToken(values: readonly string[], token: string, max?: number): string[] {
  if (values.includes(token)) return values.filter((value) => value !== token);
  if (max !== undefined && values.length >= max) return [...values];
  return [...values, token];
}

export type TagsKeyAction = "commit" | "remove-last" | "none";

export interface TagsKeyContext {
  key: string;
  /** Text typed in the field right now. */
  text: string;
  /** Whether the list already holds tokens. */
  hasTokens: boolean;
  /** An input method editor is composing text: keys belong to it. */
  isComposing?: boolean;
}

/**
 * What a key press does in a tags field: Enter or a separator key turns the typed text into a
 * token, Backspace in an empty field removes the last token, anything else is plain typing. Enter
 * with no text is left alone, so the form the field belongs to can still submit.
 */
export function tagsKeyAction(
  { key, text, hasTokens, isComposing = false }: TagsKeyContext,
  separators: readonly string[],
): TagsKeyAction {
  if (isComposing) return "none";
  const hasText = text.trim() !== "";
  if ((key === "Enter" || separators.includes(key)) && hasText) return "commit";
  if (key === "Backspace" && text === "" && hasTokens) return "remove-last";
  return "none";
}
