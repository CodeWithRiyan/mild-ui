import { formatFileSize } from "@mild-ui/primitives/file-upload";
import type {
  FileUploadItem,
  FileUploadLabels,
  FileUploadRejection,
  FileUploadRule,
} from "../types";

export const DEFAULT_FILE_LABELS: FileUploadLabels = {
  dropHint: "Drag and drop files here, or",
  browse: "Choose files",
  remove: "Remove",
  empty: "No files selected",
  done: "Uploaded",
  rejection: describeRejection,
};

function describeRejection(rejection: FileUploadRejection, rule: FileUploadRule): string {
  const { name } = rejection.file;
  if (rejection.code === "type") return `${name}: file type not allowed`;
  if (rejection.code === "size") {
    return `${name}: larger than ${formatFileSize(rule.maxSize ?? 0)}`;
  }
  return `${name}: too many files (up to ${rule.maxFiles ?? 1})`;
}

let counter = 0;

/** A list entry for a picked file, with an id that is unique within the page. */
export function createFileItem(file: File): FileUploadItem {
  counter += 1;
  return {
    id: `file-${counter}-${file.name}`,
    name: file.name,
    size: file.size,
    type: file.type,
    file,
    status: "pending",
  };
}
