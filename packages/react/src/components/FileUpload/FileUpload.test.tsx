import * as React from "react";
import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import type { FileUploadItem } from "../../types";
import { FileUpload, type FileUploadProps } from "./FileUpload";

const png = (name = "a.png", size = 100) =>
  new File([new Uint8Array(size)], name, { type: "image/png" });
const text = (name = "a.txt") => new File(["hello"], name, { type: "text/plain" });

function renderUpload(props: Partial<FileUploadProps> = {}) {
  return render(<FileUpload {...props} />);
}
const fileInput = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
const names = () =>
  [...document.querySelectorAll(".mild-file-upload__name")].map((n) => n.textContent);

describe("FileUpload", () => {
  it("opens the file dialog from the button, so it works without drag and drop", async () => {
    const user = userEvent.setup();
    const { container } = renderUpload();
    const click = vi.spyOn(fileInput(container), "click");
    await user.click(screen.getByRole("button", { name: "Choose files" }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("adds the picked files to the list and reports them", async () => {
    const user = userEvent.setup();
    const onFilesAccepted = vi.fn();
    const onItemsChange = vi.fn();
    const { container } = renderUpload({ onFilesAccepted, onItemsChange });
    const file = png("cat.png", 2048);
    await user.upload(fileInput(container), file);
    expect(names()).toEqual(["cat.png"]);
    expect(screen.getByText("2 KB")).toBeInTheDocument();
    expect(onFilesAccepted).toHaveBeenCalledWith(
      [file],
      [expect.objectContaining({ name: "cat.png", file })],
    );
    expect(onItemsChange).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("No files selected")).not.toBeInTheDocument();
  });

  it("rejects files of the wrong type and announces why", async () => {
    const onFilesRejected = vi.fn();
    const { container } = renderUpload({ accept: "image/*", onFilesRejected });
    fireEvent.change(fileInput(container), { target: { files: [text("notes.txt"), png()] } });
    expect(names()).toEqual(["a.png"]);
    expect(screen.getByRole("alert")).toHaveTextContent("notes.txt: file type not allowed");
    expect(onFilesRejected).toHaveBeenCalledWith([
      expect.objectContaining({
        code: "type",
        file: expect.objectContaining({ name: "notes.txt" }),
      }),
    ]);
  });

  it("rejects files over the size limit", () => {
    const { container } = renderUpload({ maxSize: 1024 });
    fireEvent.change(fileInput(container), { target: { files: [png("big.png", 4096)] } });
    expect(names()).toEqual([]);
    expect(screen.getByRole("alert")).toHaveTextContent("big.png: larger than 1 KB");
  });

  it("rejects files beyond maxFiles, counting the ones already listed", () => {
    const { container } = renderUpload({
      maxFiles: 2,
      defaultItems: [{ id: "x", name: "old", size: 1 }],
    });
    fireEvent.change(fileInput(container), { target: { files: [png("1.png"), png("2.png")] } });
    expect(names()).toEqual(["old", "1.png"]);
    expect(screen.getByRole("alert")).toHaveTextContent("2.png: too many files (up to 2)");
  });

  it("replaces the file when multiple is off", () => {
    const { container } = renderUpload({ multiple: false });
    fireEvent.change(fileInput(container), { target: { files: [png("1.png")] } });
    fireEvent.change(fileInput(container), { target: { files: [png("2.png")] } });
    expect(names()).toEqual(["2.png"]);
    expect(fileInput(container)).not.toHaveAttribute("multiple");
  });

  it("accepts dropped files and shows the dragging state", () => {
    const onFilesAccepted = vi.fn();
    const { container } = renderUpload({ onFilesAccepted });
    const zone = container.querySelector(".mild-file-upload__dropzone") as HTMLElement;
    fireEvent.dragOver(zone);
    expect(container.firstElementChild).toHaveClass("mild-file-upload--dragging");
    const drop = createEvent.drop(zone);
    Object.defineProperty(drop, "dataTransfer", { value: { files: [png("dropped.png")] } });
    fireEvent(zone, drop);
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
    expect(names()).toEqual(["dropped.png"]);
    expect(onFilesAccepted).toHaveBeenCalledTimes(1);
  });

  it("clears the dragging state when the pointer leaves", () => {
    const { container } = renderUpload();
    const zone = container.querySelector(".mild-file-upload__dropzone") as HTMLElement;
    fireEvent.dragOver(zone);
    fireEvent.dragLeave(zone);
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
  });

  it("ignores drops while disabled", () => {
    const { container } = renderUpload({ disabled: true });
    const zone = container.querySelector(".mild-file-upload__dropzone") as HTMLElement;
    fireEvent.dragOver(zone);
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
    const drop = createEvent.drop(zone);
    Object.defineProperty(drop, "dataTransfer", { value: { files: [png()] } });
    fireEvent(zone, drop);
    expect(names()).toEqual([]);
  });

  it("removes a file and calls onRemove", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    renderUpload({
      defaultItems: [
        { id: "1", name: "a.pdf", size: 10 },
        { id: "2", name: "b.pdf", size: 10 },
      ],
      onRemove,
    });
    await user.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(names()).toEqual(["b.pdf"]);
    expect(onRemove).toHaveBeenCalledWith(expect.objectContaining({ id: "1" }));
  });

  it("renders per-file progress for controlled items", () => {
    const items: FileUploadItem[] = [
      { id: "1", name: "a.pdf", size: 10, status: "uploading", progress: 25 },
      { id: "2", name: "b.pdf", size: 10, status: "uploading" },
    ];
    const { rerender } = renderUpload({ items });
    expect(screen.getByRole("progressbar", { name: "a.pdf upload progress" })).toHaveAttribute(
      "aria-valuenow",
      "25",
    );
    expect(screen.getByRole("progressbar", { name: "b.pdf upload progress" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
    rerender(<FileUpload items={[{ ...items[0], progress: 80 }]} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "80");
  });

  it("uses the labels and locale it is given", () => {
    renderUpload({
      locale: "id-ID",
      labels: {
        browse: "Pilih berkas",
        empty: "Belum ada berkas",
        rejection: (r) => `ditolak ${r.file.name}`,
      },
      accept: "image/*",
      defaultItems: [{ id: "1", name: "a", size: 1536 }],
    });
    expect(screen.getByRole("button", { name: "Pilih berkas" })).toBeInTheDocument();
    expect(screen.getByText("1,5 KB")).toBeInTheDocument();
  });

  it("describes the constraints and requires a file only while the list is empty", () => {
    const { container } = renderUpload({ maxFiles: 3, required: true, id: "up" });
    expect(screen.getByText("3 files at most")).toHaveAttribute("id", "up-constraints");
    expect(fileInput(container)).toBeRequired();
  });

  itHasNoSeriousAxeViolations("FileUpload", () => (
    <FileUpload
      accept="image/*"
      defaultItems={[
        { id: "1", name: "a.png", size: 10, status: "uploading", progress: 30 },
        { id: "2", name: "b.png", size: 10, status: "error", error: "Failed" },
      ]}
      error="Service down"
    />
  ));
});
