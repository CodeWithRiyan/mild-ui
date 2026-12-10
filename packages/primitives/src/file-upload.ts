/**
 * File upload: checking picked files against `accept` and a size limit with messages a person
 * can act on, a drop zone, and the keyboard of the list of picked files.
 *
 *   - `validateFiles` sorts files into accepted and rejected; each rejection has a reason
 *     ("type", "size", "count") and a message ("report.exe is not an accepted type: use .pdf or
 *     an image.", "photo.png is 12.4 MB; the limit is 5 MB.").
 *   - `createDropZone` makes an element take dropped files (`data-dragging` while files are
 *     dragged over it) and reads a file input's picks; both go to `onFiles`.
 *   - `createFileList` gives the list one tab stop: ArrowUp / ArrowDown / Home / End move between
 *     the files (`[data-file-item]`), Delete or Backspace removes the focused one (`onRemove`),
 *     and once the caller re-rendered (`update()`), focus moves to the next file, else the
 *     previous one, else `fallbackFocus` (the "Choose files" button).
 */

export type FileRejectionReason = "type" | "size" | "count";

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
  message: string;
}

export interface FileValidationOptions {
  /** Like the input's `accept`: ".pdf,image/*,text/plain". */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
  /** The most files in total (with the ones already picked). */
  maxFiles?: number;
  /** How many files are already picked. Default 0. */
  current?: number;
}

const UNITS = ["bytes", "KB", "MB", "GB", "TB"];

/** 1536 -> "1.5 KB"; 5242880 -> "5 MB" (powers of 1024). */
export function formatBytes(bytes: number): string {
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024;
    unit += 1;
  }
  if (unit === 0) return `${bytes} ${bytes === 1 ? "byte" : "bytes"}`;
  const rounded = size < 10 ? Math.round(size * 10) / 10 : Math.round(size);
  return `${rounded} ${UNITS[unit]}`;
}

/** The `accept` list, in words: ".pdf,image/*" -> ".pdf or image files". */
export function describeAccept(accept: string): string {
  const parts = accept
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (part.endsWith("/*") ? `${part.slice(0, -2)} files` : part));
  if (parts.length <= 1) return parts[0] ?? "";
  return `${parts.slice(0, -1).join(", ")} or ${parts[parts.length - 1]}`;
}

/** Whether `file` matches `accept` (extensions, exact types and "type/*"), as the input does. */
export function acceptsFile(file: File, accept: string | undefined): boolean {
  if (!accept || accept.trim() === "") return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .some((part) => {
      if (part.startsWith(".")) return name.endsWith(part);
      if (part.endsWith("/*")) return type.startsWith(part.slice(0, -1));
      return type === part;
    });
}

export function validateFiles(
  files: readonly File[],
  { accept, maxSize, maxFiles, current = 0 }: FileValidationOptions = {},
): { accepted: File[]; rejected: FileRejection[] } {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of files) {
    if (!acceptsFile(file, accept)) {
      rejected.push({
        file,
        reason: "type",
        message: `${file.name} is not an accepted file type: use ${describeAccept(accept ?? "")}.`,
      });
    } else if (maxSize !== undefined && file.size > maxSize) {
      rejected.push({
        file,
        reason: "size",
        message: `${file.name} is ${formatBytes(file.size)}; the limit is ${formatBytes(maxSize)}.`,
      });
    } else if (maxFiles !== undefined && current + accepted.length >= maxFiles) {
      rejected.push({
        file,
        reason: "count",
        message: `${file.name} was not added: ${maxFiles === 1 ? "only one file" : `at most ${maxFiles} files`} can be uploaded.`,
      });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}

export interface DropZoneOptions {
  /** The element files are dropped on. */
  element: HTMLElement;
  /** The file input whose picks are read (its `change`). */
  input?: HTMLInputElement | null;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export interface DropZoneInstance {
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export function createDropZone(options: DropZoneOptions): DropZoneInstance {
  const { element, input = null, onFiles } = options;
  let disabled = options.disabled ?? false;
  let depth = 0;

  const hasFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes("Files");

  function setDragging(dragging: boolean): void {
    if (dragging) element.setAttribute("data-dragging", "");
    else element.removeAttribute("data-dragging");
  }

  function handleDragEnter(event: DragEvent): void {
    if (disabled || !hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    setDragging(true);
  }

  function handleDragOver(event: DragEvent): void {
    if (disabled || !hasFiles(event)) return;
    // Allows the drop.
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave(): void {
    depth = Math.max(0, depth - 1);
    if (depth === 0) setDragging(false);
  }

  function handleDrop(event: DragEvent): void {
    if (disabled) return;
    event.preventDefault();
    depth = 0;
    setDragging(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length > 0) onFiles(files);
  }

  function handleChange(): void {
    if (!input) return;
    const files = Array.from(input.files ?? []);
    // Emptied, so that picking the same file again is a change too.
    input.value = "";
    if (!disabled && files.length > 0) onFiles(files);
  }

  element.addEventListener("dragenter", handleDragEnter);
  element.addEventListener("dragover", handleDragOver);
  element.addEventListener("dragleave", handleDragLeave);
  element.addEventListener("drop", handleDrop);
  input?.addEventListener("change", handleChange);

  return {
    setDisabled: (next) => {
      disabled = next;
      if (disabled) setDragging(false);
    },
    destroy: () => {
      element.removeEventListener("dragenter", handleDragEnter);
      element.removeEventListener("dragover", handleDragOver);
      element.removeEventListener("dragleave", handleDragLeave);
      element.removeEventListener("drop", handleDrop);
      input?.removeEventListener("change", handleChange);
    },
  };
}

export interface FileListOptions {
  /** The list; its files are the `[data-file-item]` descendants, in order. */
  element: HTMLElement;
  /** Where focus goes when the last file is removed. */
  fallbackFocus?: () => HTMLElement | null | undefined;
  disabled?: boolean;
  /** The user asked to remove the file at `index` (Delete, Backspace). */
  onRemove: (index: number) => void;
}

export interface FileListInstance {
  /** After the caller re-rendered the list: the tab stop, and focus after a removal. */
  update: () => void;
  /** Removes the file at `index` as Delete does (a remove button's click): focus follows. */
  remove: (index: number) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

export function createFileList(options: FileListOptions): FileListInstance {
  const { element, onRemove } = options;
  let disabled = options.disabled ?? false;
  let current = 0;
  /** The index to focus after a removal, once re-rendered. */
  let pending: number | null = null;

  const items = () => Array.from(element.querySelectorAll<HTMLElement>("[data-file-item]"));

  function update(): void {
    const list = items();
    const removed = pending;
    pending = null;
    if (removed !== null) current = removed;
    current = Math.min(current, Math.max(0, list.length - 1));
    list.forEach((item, index) => item.setAttribute("tabindex", index === current ? "0" : "-1"));
    // After a removal: the file now at its place (the next one), else the previous, else out.
    if (removed !== null) {
      if (list.length === 0) options.fallbackFocus?.()?.focus();
      else list[current].focus();
    }
  }

  function focusAt(index: number): void {
    const list = items();
    if (index < 0 || index >= list.length) return;
    current = index;
    update();
    list[index].focus();
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const item = (event.target as HTMLElement).closest<HTMLElement>("[data-file-item]");
    // Keys on the item itself, not on a button inside it.
    if (!item || event.target !== item) return;
    const index = items().indexOf(item);
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(index + 1);
        return;
      case "ArrowUp":
        event.preventDefault();
        focusAt(index - 1);
        return;
      case "Home":
        event.preventDefault();
        focusAt(0);
        return;
      case "End":
        event.preventDefault();
        focusAt(items().length - 1);
        return;
      case "Delete":
      case "Backspace":
        if (disabled) return;
        event.preventDefault();
        remove(index);
        return;
      default:
        return;
    }
  }

  function remove(index: number): void {
    pending = index;
    onRemove(index);
  }

  function handleFocusIn(event: FocusEvent): void {
    const item = (event.target as HTMLElement).closest<HTMLElement>("[data-file-item]");
    const index = item ? items().indexOf(item) : -1;
    if (index !== -1 && index !== current) {
      current = index;
      update();
    }
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("focusin", handleFocusIn);
  update();

  return {
    update,
    remove: (index) => {
      if (!disabled) remove(index);
    },
    setDisabled: (next) => {
      disabled = next;
    },
    destroy: () => {
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("focusin", handleFocusIn);
    },
  };
}
