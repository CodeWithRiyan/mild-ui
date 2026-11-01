"use client";

// packages/react/src/components/FileUpload/FileUpload.tsx
import * as React from "react";
import { formatFileSize, validateFiles } from "@mild-ui/primitives/file-upload";
import type { FileUploadCoreProps, FileUploadItem, FileUploadRejection } from "../../types";
import { cn } from "../../utils";
import { createFileItem, DEFAULT_FILE_LABELS } from "../../utils/file-upload";
import { useControllableState } from "../../hooks/useControllableState";
import { FileUploadList } from "./FileUploadList";

const NO_ITEMS: FileUploadItem[] = [];

export interface FileUploadProps
  extends
    FileUploadCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, keyof FileUploadCoreProps | "children" | "onDrop"> {}

function constraintText(props: FileUploadCoreProps): string {
  const parts: string[] = [];
  if (props.accept) parts.push(props.accept.split(",").join(", "));
  if (props.maxSize !== undefined)
    parts.push(`up to ${formatFileSize(props.maxSize, props.locale)}`);
  if (props.maxFiles !== undefined) parts.push(`${props.maxFiles} files at most`);
  return parts.join(" · ");
}

/**
 * Pick files with a button or by dropping them on the area; the button works without any drag and
 * drop. Files are checked against `accept`, `maxSize` and `maxFiles`; the ones that pass go to
 * `onFilesAccepted` and into the list, the others are reported and announced. Per-file progress
 * comes from you: update an item's `status` and `progress` and it renders a progress bar.
 */
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>((props, ref) => {
  const {
    items: itemsProp,
    defaultItems,
    onItemsChange,
    onFilesAccepted,
    onFilesRejected,
    onRemove,
    accept,
    maxSize,
    maxFiles,
    multiple = true,
    locale,
    labels,
    error,
    size = "md",
    invalid = false,
    disabled = false,
    name,
    id,
    required,
    className,
    ...rest
  } = props;
  const text = { ...DEFAULT_FILE_LABELS, ...labels };
  const [items, setItems] = useControllableState<FileUploadItem[]>(
    itemsProp,
    defaultItems ?? NO_ITEMS,
    onItemsChange,
  );
  const [messages, setMessages] = React.useState<string[]>([]);
  const [dragging, setDragging] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const rule = { accept, maxSize, maxFiles };

  const receive = (picked: File[]): void => {
    // A single-file field replaces its file, so the old one does not count against the limit.
    const result = validateFiles(picked, { ...rule, multiple }, multiple ? items.length : 0);
    const added = result.accepted.map(createFileItem);
    setMessages(result.rejected.map((rejection) => text.rejection(rejection, rule)));
    if (result.rejected.length > 0) onFilesRejected?.(result.rejected as FileUploadRejection[]);
    if (added.length === 0) return;
    setItems(multiple ? [...items, ...added] : added);
    onFilesAccepted?.(result.accepted, added);
  };

  const handleRemove = (item: FileUploadItem): void => {
    setMessages([]);
    setItems(items.filter((candidate) => candidate.id !== item.id));
    onRemove?.(item);
  };

  const hasProblem = invalid || Boolean(error) || messages.length > 0;
  const hint = constraintText(props);
  return (
    <div
      ref={ref}
      className={cn(
        "mild-file-upload",
        `mild-file-upload--${size}`,
        dragging && "mild-file-upload--dragging",
        disabled && "mild-file-upload--disabled",
        hasProblem && "mild-file-upload--invalid",
        className,
      )}
      {...rest}
    >
      <div
        className="mild-file-upload__dropzone"
        onDragOver={(event) => {
          if (disabled) return;
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) receive([...event.dataTransfer.files]);
        }}
      >
        <input
          ref={input}
          id={inputId}
          type="file"
          hidden
          name={name}
          accept={accept}
          multiple={multiple}
          required={required && items.length === 0}
          disabled={disabled}
          onChange={(event) => {
            receive([...(event.target.files ?? [])]);
            // Picking the same file again must fire a change event.
            event.target.value = "";
          }}
        />
        <span className="mild-file-upload__hint">{text.dropHint}</span>
        <button
          type="button"
          className="mild-file-upload__button"
          disabled={disabled}
          aria-describedby={hint ? `${inputId}-constraints` : undefined}
          onClick={() => input.current?.click()}
        >
          {text.browse}
        </button>
        {hint && (
          <span id={`${inputId}-constraints`} className="mild-file-upload__constraints">
            {hint}
          </span>
        )}
      </div>
      <div role="alert" className="mild-file-upload__errors">
        {error && <p className="mild-file-upload__error">{error}</p>}
        {messages.map((message) => (
          <p key={message} className="mild-file-upload__error">
            {message}
          </p>
        ))}
      </div>
      {items.length === 0 ? (
        <p className="mild-file-upload__empty">{text.empty}</p>
      ) : (
        <FileUploadList
          items={items}
          labels={text}
          locale={locale}
          disabled={disabled}
          onRemove={handleRemove}
        />
      )}
    </div>
  );
});
FileUpload.displayName = "FileUpload";
