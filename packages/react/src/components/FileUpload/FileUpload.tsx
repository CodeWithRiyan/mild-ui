"use client";

// packages/react/src/components/FileUpload/FileUpload.tsx
//
// A drop zone with a "Choose files" button, the accept / maxSize rules and messages for the files
// that break them, and the list of picked files with the progress your app reports. Behaviour
// (the checks and their messages, dropping, the list's keyboard: arrows, Delete / Backspace with
// focus moved on) comes from `@mild-ui/primitives/file-upload`; this file renders.
import * as React from "react";
import {
  createDropZone,
  createFileList,
  describeAccept,
  formatBytes,
  validateFiles,
} from "@mild-ui/primitives/file-upload";
import type { FileRejection, FileUploadCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { Progress } from "../Progress";
import { UploadIcon, XIcon } from "../icons";

export interface FileUploadProps
  extends
    FileUploadCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Class names for the inner parts. */
  ui?: {
    dropzone?: string;
    button?: string;
    rules?: string;
    errors?: string;
    list?: string;
    item?: string;
    remove?: string;
  };
}

let nextFileId = 0;
const fileIds = new WeakMap<File, number>();
/** A stable key per File object, so a file keeps its row while others are removed. */
const keyOf = (file: File) => {
  if (!fileIds.has(file)) fileIds.set(file, ++nextFileId);
  return fileIds.get(file)!;
};

/** "PDF or image files, up to 5 MB" from `accept` and `maxSize`. */
function rulesText(accept?: string, maxSize?: number): string {
  const parts: string[] = [];
  if (accept) parts.push(describeAccept(accept));
  if (maxSize !== undefined) parts.push(`up to ${formatBytes(maxSize)}`);
  return parts.join(", ");
}

/**
 * Files to upload: a drop zone (a group named by `label`) that takes dropped files, a "Choose
 * files" button, the rules (`accept`, `maxSize`, `maxFiles`), and an alert listing the files
 * that were not added and why ("photo.png is 12 MB; the limit is 5 MB."). The picked files are a
 * list with their size and, from `progress` (by file name, 0-100), a progress bar
 * (`role="progressbar"`). The list is one tab stop: the arrows move between files, Delete or
 * Backspace removes the focused one and focus moves to the next (the last one gone, back to the
 * button). Your app uploads the files it gets through `onValueChange`.
 */
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      accept,
      maxSize,
      maxFiles,
      multiple = true,
      progress,
      onReject,
      label = "Upload files",
      buttonLabel = "Choose files",
      hint = "Drag and drop files here, or",
      disabled = false,
      size = "md",
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [rejections, setRejections] = React.useState<FileRejection[]>([]);
    const button = React.useRef<HTMLButtonElement>(null);
    const input = React.useRef<HTMLInputElement>(null);
    const baseId = React.useId();
    const rules = rulesText(accept, maxSize);

    function add(files: File[]): void {
      const picked = multiple ? files : files.slice(0, 1);
      const { accepted, rejected } = validateFiles(picked, {
        accept,
        maxSize,
        maxFiles: multiple ? maxFiles : 1,
        current: multiple ? current.length : 0,
      });
      setRejections(rejected);
      if (rejected.length > 0) onReject?.(rejected);
      if (accepted.length > 0) setCurrent(multiple ? [...current, ...accepted] : accepted);
    }

    function remove(index: number): void {
      setCurrent(current.filter((_, position) => position !== index));
    }

    const zone = useMachine(
      (element: HTMLDivElement, options) =>
        createDropZone({ element, input: input.current, ...options }),
      { disabled, onFiles: add },
    );
    const list = useMachine(
      (element: HTMLUListElement, options) =>
        createFileList({ element, fallbackFocus: () => button.current, ...options }),
      { disabled, onRemove: remove },
    );

    useIsomorphicLayoutEffect(() => {
      zone.instance.current?.setDisabled(disabled);
      list.instance.current?.setDisabled(disabled);
      list.instance.current?.update();
    });

    return (
      <div
        ref={ref}
        className={cn("mild-file-upload", `mild-file-upload--${size}`, className)}
        {...rest}
      >
        <div
          ref={zone.ref}
          role="group"
          aria-label={label}
          aria-describedby={rules ? `${baseId}-rules` : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn("mild-file-upload__dropzone", ui?.dropzone)}
        >
          <UploadIcon className="mild-file-upload__icon" />
          <p className="mild-file-upload__hint">{hint}</p>
          <button
            ref={button}
            type="button"
            disabled={disabled}
            className={cn("mild-file-upload__button", ui?.button)}
            onClick={() => input.current?.click()}
          >
            {buttonLabel}
          </button>
          {rules && (
            <p id={`${baseId}-rules`} className={cn("mild-file-upload__rules", ui?.rules)}>
              {rules}
            </p>
          )}
          <input
            ref={input}
            type="file"
            hidden
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            className="mild-file-upload__input"
          />
        </div>
        <div role="alert" className={cn("mild-file-upload__errors", ui?.errors)}>
          {rejections.map((rejection) => (
            <p key={keyOf(rejection.file)}>{rejection.message}</p>
          ))}
        </div>
        <ul
          ref={list.ref}
          aria-label="Files"
          aria-describedby={`${baseId}-keys`}
          className={cn("mild-file-upload__list", ui?.list)}
          hidden={current.length === 0}
        >
          {current.map((file, index) => {
            const percent = progress?.[file.name];
            return (
              <li
                key={keyOf(file)}
                data-file-item=""
                data-file-name={file.name}
                // The primitive moves the tab stop; rendered for the server markup.
                tabIndex={index === 0 ? 0 : -1}
                className={cn("mild-file-upload__item", ui?.item)}
              >
                <span className="mild-file-upload__name">{file.name}</span>
                <span className="mild-file-upload__size">{formatBytes(file.size)}</span>
                {percent !== undefined && (
                  <Progress
                    value={percent}
                    label={`Uploading ${file.name}`}
                    size="sm"
                    className="mild-file-upload__progress"
                  />
                )}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Remove ${file.name}`}
                  disabled={disabled}
                  className={cn("mild-file-upload__remove", ui?.remove)}
                  onClick={() => list.instance.current?.remove(index)}
                >
                  <XIcon />
                </button>
              </li>
            );
          })}
        </ul>
        <p id={`${baseId}-keys`} hidden>
          Press Delete to remove the focused file.
        </p>
      </div>
    );
  },
);
FileUpload.displayName = "FileUpload";
