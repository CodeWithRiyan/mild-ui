import * as React from "react";
import { formatFileSize } from "@mild-ui/primitives/file-upload";
import type { FileUploadItem, FileUploadLabels } from "../../types";
import { cn } from "../../utils";
import { CheckCircleIcon, XCircleIcon, XIcon } from "../icons";
import { Progress } from "../Progress";

export interface FileUploadListProps {
  items: readonly FileUploadItem[];
  labels: FileUploadLabels;
  locale?: string;
  disabled: boolean;
  onRemove: (item: FileUploadItem) => void;
}

function StatusLine({ item, labels }: { item: FileUploadItem; labels: FileUploadLabels }) {
  if (item.status === "error") {
    return (
      <span className="mild-file-upload__status mild-file-upload__status--error">
        <XCircleIcon aria-hidden="true" /> {item.error}
      </span>
    );
  }
  if (item.status === "done") {
    return (
      <span className="mild-file-upload__status mild-file-upload__status--done">
        <CheckCircleIcon aria-hidden="true" /> {labels.done}
      </span>
    );
  }
  return null;
}

/** The files of a `FileUpload`: name, size, per-file progress and a remove button. */
export function FileUploadList(props: FileUploadListProps): React.ReactElement {
  const { items, labels, locale, disabled, onRemove } = props;
  return (
    <ul className="mild-file-upload__list">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "mild-file-upload__item",
            `mild-file-upload__item--${item.status ?? "pending"}`,
          )}
        >
          <div className="mild-file-upload__meta">
            <span className="mild-file-upload__name">{item.name}</span>
            <span className="mild-file-upload__size">{formatFileSize(item.size, locale)}</span>
            <StatusLine item={item} labels={labels} />
          </div>
          {item.status === "uploading" && (
            <Progress
              size="sm"
              value={item.progress ?? 0}
              label={`${item.name} upload progress`}
              showValue
            />
          )}
          <button
            type="button"
            className="mild-file-upload__remove"
            disabled={disabled}
            aria-label={`${labels.remove} ${item.name}`}
            onClick={() => onRemove(item)}
          >
            <XIcon aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
