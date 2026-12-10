import { afterEach, describe, expect, it, vi } from "vitest";
import {
  acceptsFile,
  createDropZone,
  createFileList,
  describeAccept,
  formatBytes,
  validateFiles,
  type FileListInstance,
} from "./file-upload";

const file = (name: string, size: number, type = "") =>
  new File([new Uint8Array(size)], name, { type });

afterEach(() => {
  document.body.innerHTML = "";
});

describe("validation", () => {
  it("formats sizes in powers of 1024", () => {
    expect(formatBytes(0)).toBe("0 bytes");
    expect(formatBytes(1)).toBe("1 byte");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
    expect(formatBytes(13 * 1024 * 1024 + 400_000)).toBe("13 MB");
    expect(formatBytes(2 ** 50)).toBe("1024 TB");
  });

  it("accept: extensions, exact types and wildcards", () => {
    expect(acceptsFile(file("a.PDF", 1), ".pdf")).toBe(true);
    expect(acceptsFile(file("a.png", 1, "image/png"), "image/*")).toBe(true);
    expect(acceptsFile(file("a.txt", 1, "text/plain"), "text/plain, .md")).toBe(true);
    expect(acceptsFile(file("a.exe", 1, "application/x-msdownload"), ".pdf,image/*")).toBe(false);
    expect(acceptsFile(file("a.exe", 1), undefined)).toBe(true);
    expect(acceptsFile(file("a.exe", 1), " ")).toBe(true);
    expect(describeAccept(".pdf,image/*")).toBe(".pdf or image files");
    expect(describeAccept(".pdf, .doc, .docx")).toBe(".pdf, .doc or .docx");
    expect(describeAccept(".pdf")).toBe(".pdf");
    expect(describeAccept("")).toBe("");
  });

  it("sorts files with messages a person can act on", () => {
    const { accepted, rejected } = validateFiles(
      [
        file("report.pdf", 1000, "application/pdf"),
        file("setup.exe", 10),
        file("photo.png", 6 * 1024 * 1024, "image/png"),
        file("scan.png", 2000, "image/png"),
        file("more.png", 10, "image/png"),
      ],
      { accept: ".pdf,image/*", maxSize: 5 * 1024 * 1024, maxFiles: 3, current: 1 },
    );
    expect(accepted.map((f) => f.name)).toEqual(["report.pdf", "scan.png"]);
    expect(rejected.map(({ reason, message }) => [reason, message])).toEqual([
      ["type", "setup.exe is not an accepted file type: use .pdf or image files."],
      ["size", "photo.png is 6 MB; the limit is 5 MB."],
      ["count", "more.png was not added: at most 3 files can be uploaded."],
    ]);
    expect(validateFiles([file("a", 1), file("b", 1)], { maxFiles: 1 }).rejected[0].message).toBe(
      "b was not added: only one file can be uploaded.",
    );
    expect(validateFiles([file("a", 1)]).accepted).toHaveLength(1);
  });
});

function dragEvent(type: string, files: File[] = [], types = ["Files"]) {
  const event = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
  Object.defineProperty(event, "dataTransfer", {
    value: { types, files, dropEffect: "none" },
  });
  return event;
}

describe("createDropZone", () => {
  it("takes dropped files, marks the drag, reads the input and empties it", () => {
    document.body.innerHTML = `<div><input type="file" /></div>`;
    const element = document.querySelector("div")!;
    const input = document.querySelector("input")!;
    const onFiles = vi.fn();
    const zone = createDropZone({ element, input, onFiles });
    const enter = dragEvent("dragenter");
    element.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(element.hasAttribute("data-dragging")).toBe(true);
    const over = dragEvent("dragover");
    element.dispatchEvent(over);
    expect(over.defaultPrevented).toBe(true);
    expect(over.dataTransfer!.dropEffect).toBe("copy");
    // Entering a child then leaving it keeps the mark.
    element.dispatchEvent(dragEvent("dragenter"));
    element.dispatchEvent(dragEvent("dragleave"));
    expect(element.hasAttribute("data-dragging")).toBe(true);
    element.dispatchEvent(dragEvent("dragleave"));
    expect(element.hasAttribute("data-dragging")).toBe(false);
    // Text being dragged is not ours.
    const text = dragEvent("dragenter", [], ["text/plain"]);
    element.dispatchEvent(text);
    expect(text.defaultPrevented).toBe(false);
    element.dispatchEvent(dragEvent("dragover", [], ["text/plain"]));
    const dropped = [file("a.txt", 1)];
    element.dispatchEvent(dragEvent("drop", dropped));
    expect(onFiles).toHaveBeenLastCalledWith(dropped);
    element.dispatchEvent(dragEvent("drop", []));
    expect(onFiles).toHaveBeenCalledTimes(1);

    const picked = [file("b.txt", 1)];
    Object.defineProperty(input, "files", { value: picked, configurable: true });
    input.dispatchEvent(new Event("change"));
    expect(onFiles).toHaveBeenLastCalledWith(picked);
    expect(input.value).toBe("");

    zone.setDisabled(true);
    element.dispatchEvent(dragEvent("dragenter"));
    element.dispatchEvent(dragEvent("dragover"));
    element.dispatchEvent(dragEvent("drop", dropped));
    input.dispatchEvent(new Event("change"));
    expect(onFiles).toHaveBeenCalledTimes(2);
    zone.setDisabled(false);
    zone.destroy();
    element.dispatchEvent(dragEvent("drop", dropped));
    expect(onFiles).toHaveBeenCalledTimes(2);
  });

  it("works without an input, and a drag event without data", () => {
    document.body.innerHTML = `<div></div>`;
    const element = document.querySelector("div")!;
    const onFiles = vi.fn();
    const zone = createDropZone({ element, onFiles });
    const bare = new Event("dragenter", { cancelable: true });
    element.dispatchEvent(bare);
    expect(bare.defaultPrevented).toBe(false);
    const over = new Event("dragover", { cancelable: true });
    Object.defineProperty(over, "dataTransfer", { value: { types: ["Files"] } });
    element.dispatchEvent(over);
    expect(over.defaultPrevented).toBe(true);
    element.dispatchEvent(new Event("drop", { cancelable: true }));
    expect(onFiles).not.toHaveBeenCalled();
    zone.destroy();
  });
});

describe("createFileList", () => {
  function mount(names: string[]) {
    document.body.innerHTML = `<button id="pick">Choose files</button><ul></ul>`;
    const element = document.querySelector("ul")!;
    let files = [...names];
    const render = () => {
      element.innerHTML = files
        .map((name) => `<li data-file-item>${name} <button>Remove</button></li>`)
        .join("");
    };
    render();
    const onRemove = vi.fn((index: number) => {
      files = files.filter((_, i) => i !== index);
      render();
      list.update();
    });
    const list: FileListInstance = createFileList({
      element,
      onRemove,
      fallbackFocus: () => document.getElementById("pick"),
    });
    const item = (index: number) =>
      element.querySelectorAll<HTMLElement>("[data-file-item]")[index];
    return { element, list, onRemove, item };
  }

  const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
  };

  it("one tab stop; arrows, Home and End move between the files", () => {
    const { item } = mount(["a", "b", "c"]);
    expect([0, 1, 2].map((i) => item(i).getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    item(0).focus();
    press("ArrowDown");
    expect(document.activeElement).toBe(item(1));
    expect(item(1).getAttribute("tabindex")).toBe("0");
    press("End");
    expect(document.activeElement).toBe(item(2));
    press("ArrowDown");
    expect(document.activeElement).toBe(item(2));
    press("Home");
    expect(document.activeElement).toBe(item(0));
    press("ArrowUp");
    expect(document.activeElement).toBe(item(0));
    expect(press("x").defaultPrevented).toBe(false);
    // A click (focus) moves the tab stop too.
    item(2).focus();
    expect(item(2).getAttribute("tabindex")).toBe("0");
  });

  it("Delete and Backspace remove the focused file; focus goes next, previous, then out", () => {
    const { item, onRemove, element } = mount(["a", "b", "c"]);
    item(1).focus();
    expect(press("Delete").defaultPrevented).toBe(true);
    expect(onRemove).toHaveBeenLastCalledWith(1);
    expect(document.activeElement).toBe(item(1));
    expect(item(1).textContent).toContain("c");
    press("Backspace");
    expect(document.activeElement).toBe(item(0));
    expect(item(0).textContent).toContain("a");
    press("Delete");
    expect(document.activeElement).toBe(document.getElementById("pick"));
    expect(element.children).toHaveLength(0);
  });

  it("keys on a button inside a file are the button's; disabled keeps files", () => {
    const { item, onRemove, list } = mount(["a", "b"]);
    const button = item(0).querySelector("button")!;
    button.focus();
    press("Delete");
    expect(onRemove).not.toHaveBeenCalled();
    list.setDisabled(true);
    item(0).focus();
    press("Delete");
    expect(onRemove).not.toHaveBeenCalled();
    list.remove(1);
    expect(onRemove).not.toHaveBeenCalled();
    list.setDisabled(false);
    // A remove button's click: the same as Delete, focus goes to the next file.
    list.remove(0);
    expect(onRemove).toHaveBeenLastCalledWith(0);
    expect(document.activeElement).toBe(item(0));
    list.destroy();
    press("Delete");
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
