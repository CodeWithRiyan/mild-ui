import { h, nextTick } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fileUploadCases } from "@mild-ui/test-cases/file-upload";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { FileUpload, type FileUploadItem } from "./index";

const png = (name = "a.png", size = 100) =>
  new File([new Uint8Array(size)], name, { type: "image/png" });
const text = (name = "a.txt") => new File(["hello"], name, { type: "text/plain" });

async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => h(FileUpload, props)));
  await nextTick();
  return view;
}
const fileInput = (container: Element) =>
  container.querySelector<HTMLInputElement>('input[type="file"]') as HTMLInputElement;
const names = () =>
  [...document.querySelectorAll(".mild-file-upload__name")].map((n) => n.textContent);
const pick = async (container: Element, files: File[]) => {
  await fireEvent.change(fileInput(container), { target: { files } });
};

runComponentCases(fileUploadCases, (c) => h(FileUpload, caseProps(c)));

describe("FileUpload", () => {
  it("opens the file dialog from the button, so it works without drag and drop", async () => {
    const user = userEvent.setup();
    const { container } = await mount();
    const click = vi.spyOn(fileInput(container), "click");
    await user.click(screen.getByRole("button", { name: "Choose files" }));
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("adds the picked files to the list and reports them", async () => {
    const user = userEvent.setup();
    const onAccepted = vi.fn();
    const onUpdate = vi.fn();
    const { container } = await mount({
      onFilesAccepted: onAccepted,
      "onUpdate:items": onUpdate,
    });
    const file = png("cat.png", 2048);
    await user.upload(fileInput(container), file);
    expect(names()).toEqual(["cat.png"]);
    expect(screen.getByText("2 KB")).toBeInTheDocument();
    expect(onAccepted).toHaveBeenCalledWith(
      [file],
      [expect.objectContaining({ name: "cat.png", file })],
    );
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("No files selected")).not.toBeInTheDocument();
  });

  it("rejects files of the wrong type and announces why", async () => {
    const onRejected = vi.fn();
    const { container } = await mount({ accept: "image/*", onFilesRejected: onRejected });
    await pick(container, [text("notes.txt"), png()]);
    expect(names()).toEqual(["a.png"]);
    expect(screen.getByRole("alert")).toHaveTextContent("notes.txt: file type not allowed");
    expect(onRejected).toHaveBeenCalledWith([
      expect.objectContaining({
        code: "type",
        file: expect.objectContaining({ name: "notes.txt" }),
      }),
    ]);
  });

  it("rejects files over the size limit", async () => {
    const { container } = await mount({ maxSize: 1024 });
    await pick(container, [png("big.png", 4096)]);
    expect(names()).toEqual([]);
    expect(screen.getByRole("alert")).toHaveTextContent("big.png: larger than 1 KB");
  });

  it("rejects files beyond maxFiles, counting the ones already listed", async () => {
    const { container } = await mount({
      maxFiles: 2,
      defaultItems: [{ id: "x", name: "old", size: 1 }],
    });
    await pick(container, [png("1.png"), png("2.png")]);
    expect(names()).toEqual(["old", "1.png"]);
    expect(screen.getByRole("alert")).toHaveTextContent("2.png: too many files (up to 2)");
  });

  it("replaces the file when multiple is off", async () => {
    const { container } = await mount({ multiple: false });
    await pick(container, [png("1.png")]);
    await pick(container, [png("2.png")]);
    expect(names()).toEqual(["2.png"]);
    expect(fileInput(container)).not.toHaveAttribute("multiple");
  });

  it("accepts dropped files and shows the dragging state", async () => {
    const onAccepted = vi.fn();
    const { container } = await mount({ onFilesAccepted: onAccepted });
    const zone = container.querySelector<HTMLElement>(".mild-file-upload__dropzone") as HTMLElement;
    await fireEvent.dragOver(zone);
    expect(container.firstElementChild).toHaveClass("mild-file-upload--dragging");
    await fireEvent.drop(zone, { dataTransfer: { files: [png("dropped.png")] } });
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
    expect(names()).toEqual(["dropped.png"]);
    expect(onAccepted).toHaveBeenCalledTimes(1);
  });

  it("clears the dragging state when the pointer leaves", async () => {
    const { container } = await mount();
    const zone = container.querySelector<HTMLElement>(".mild-file-upload__dropzone") as HTMLElement;
    await fireEvent.dragOver(zone);
    await fireEvent.dragLeave(zone);
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
  });

  it("ignores drops while disabled", async () => {
    const { container } = await mount({ disabled: true });
    const zone = container.querySelector<HTMLElement>(".mild-file-upload__dropzone") as HTMLElement;
    await fireEvent.dragOver(zone);
    expect(container.firstElementChild).not.toHaveClass("mild-file-upload--dragging");
    await fireEvent.drop(zone, { dataTransfer: { files: [png()] } });
    expect(names()).toEqual([]);
  });

  it("removes a file and emits remove", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    await mount({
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

  it("renders per-file progress for controlled items", async () => {
    const items: FileUploadItem[] = [
      { id: "1", name: "a.pdf", size: 10, status: "uploading", progress: 25 },
      { id: "2", name: "b.pdf", size: 10, status: "uploading" },
    ];
    await mount({ items });
    expect(screen.getByRole("progressbar", { name: "a.pdf upload progress" })).toHaveAttribute(
      "aria-valuenow",
      "25",
    );
    expect(screen.getByRole("progressbar", { name: "b.pdf upload progress" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  });

  it("uses the labels and locale it is given", async () => {
    await mount({
      locale: "id-ID",
      labels: { browse: "Pilih berkas", empty: "Belum ada berkas" },
      defaultItems: [{ id: "1", name: "a", size: 1536 }],
    });
    expect(screen.getByRole("button", { name: "Pilih berkas" })).toBeInTheDocument();
    expect(screen.getByText("1,5 KB")).toBeInTheDocument();
  });

  it("ignores a drop that carries no files and a change without files", async () => {
    const { container } = await mount();
    const zone = container.querySelector<HTMLElement>(".mild-file-upload__dropzone") as HTMLElement;
    await fireEvent.drop(zone);
    await fireEvent.change(fileInput(container));
    expect(names()).toEqual([]);
  });

  it("does not require a file once the list holds one, nor when not required", async () => {
    const { container } = await mount({
      required: true,
      defaultItems: [{ id: "1", name: "a", size: 1 }],
    });
    expect(fileInput(container)).not.toBeRequired();
    const optional = await mount();
    expect(fileInput(optional.container)).not.toBeRequired();
  });

  it("describes the constraints and requires a file only while the list is empty", async () => {
    const { container } = await mount({ maxFiles: 3, required: true, id: "up" });
    expect(screen.getByText("3 files at most")).toHaveAttribute("id", "up-constraints");
    expect(fileInput(container)).toBeRequired();
  });
});

itHasNoSeriousAxeViolations("FileUpload", () =>
  h(FileUpload, {
    accept: "image/*",
    error: "Service down",
    defaultItems: [
      { id: "1", name: "a.png", size: 10, status: "uploading", progress: 30 },
      { id: "2", name: "b.png", size: 10, status: "error", error: "Failed" },
    ],
  }),
);
