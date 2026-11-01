// TagsInput types.
import type { TokenRejection } from "@mild-ui/primitives/tags";
import type { Size } from "./common";

export type { TokenRejection } from "@mild-ui/primitives/tags";

/** What happened to the list, for the live region. */
export type TagsInputEvent =
  | { type: "added"; token: string }
  | { type: "removed"; token: string }
  | { type: "rejected"; token: string; reason: TokenRejection["reason"] };

export interface TagsInputCoreProps {
  /** The tags (controlled). */
  value?: string[];
  /** The initial tags. */
  defaultValue?: string[];
  /** Called with the new list whenever a tag is added or removed. */
  onValueChange?: (value: string[]) => void;
  /** Keys that end a tag besides Enter. Pasted text also splits on them. Default `[","]`. */
  separators?: string[];
  /** Most tags the field holds. Default: no limit. */
  max?: number;
  /** Allow the same tag twice. Default `false`. */
  allowDuplicates?: boolean;
  /** Return `false` to refuse a tag, e.g. an invalid email. */
  validate?: (token: string) => boolean;
  /** Called with the tags that were refused (duplicate, over `max`, or failed `validate`). */
  onTokenRejected?: (rejections: TokenRejection[]) => void;
  /** Turn the typed text into a tag when the field loses focus. Default `false`. */
  addOnBlur?: boolean;
  /** Builds the live-region text for a change. */
  formatAnnouncement?: (event: TagsInputEvent) => string;
  /** Start of the close button's name; the tag text follows. Default `"Remove"`. */
  removeLabel?: string;
  size?: Size;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  /** Submits each tag through a hidden input with this name. */
  name?: string;
  id?: string;
  required?: boolean;
}
