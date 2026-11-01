// FileUpload types.
import type { FileRejection } from "@mild-ui/primitives/file-upload";
import type { Size } from "./common";

export type { FileRejectionCode } from "@mild-ui/primitives/file-upload";

export type FileUploadStatus = "pending" | "uploading" | "done" | "error";

/** One file in the list. The component adds picked files; you report progress by updating items. */
export interface FileUploadItem {
  id: string;
  name: string;
  /** Size in bytes. */
  size: number;
  type?: string;
  /** The picked file, present on items the component created. */
  file?: File;
  /** Upload progress, 0 to 100. Shown as a progress bar while `status` is `"uploading"`. */
  progress?: number;
  /** Default `"pending"`. */
  status?: FileUploadStatus;
  /** Message shown when `status` is `"error"`. */
  error?: string;
}

export type FileUploadRejection = FileRejection<File>;

export interface FileUploadRule {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
}

export interface FileUploadLabels {
  /** Hint in the drop area. */
  dropHint: string;
  /** Name of the button that opens the file dialog. */
  browse: string;
  /** Start of a remove button's name; the file name follows. */
  remove: string;
  /** Shown instead of the list while it is empty. */
  empty: string;
  /** Text of a finished upload. */
  done: string;
  /** Builds the message for a rejected file. */
  rejection: (rejection: FileUploadRejection, rule: FileUploadRule) => string;
}

export interface FileUploadProps {
  /** `v-model:items`: the files shown. Makes the list controlled. */
  items?: FileUploadItem[];
  /** The initial files. */
  defaultItems?: FileUploadItem[];
  /** Allowed types, in `<input accept>` syntax such as `"image/*,.pdf"`. */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files in the list. */
  maxFiles?: number;
  /** Allow picking several files. Default `true`. */
  multiple?: boolean;
  /** Locale for the file sizes. */
  locale?: string;
  /** Replaces the English strings. */
  labels?: Partial<FileUploadLabels>;
  /** A message about the field as a whole, e.g. a server failure. Marks it invalid. */
  error?: string;
  size?: Size;
  invalid?: boolean;
  disabled?: boolean;
  /** Name of the form field; the picked files are submitted with it. */
  name?: string;
  id?: string;
  required?: boolean;
}
