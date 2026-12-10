import { nextTick } from "vue";
import { fireEvent, render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FileUpload } from "./index";
import { fileUploadCases } from "@mild-ui/test-cases/file-upload";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(fileUploadCases, rendererFor(fileUploadCases));

const file = (name: string, size: number, type = "") =>
  new File([new Uint8Array(size)], name, { type });
const input = (container: Element) =>
  container.querySelector<HTMLInputElement>('input[type="file"]')!;
const settle = async () => {
  await nextTick();
  await nextTick();
};

async function drop(element: Element, files: File[]) {
  const data = { types: ["Files"], files, dropEffect: "none" };
  await fireEvent.dragEnter(element, { dataTransfer: data });
  await fireEvent.dragOver(element, { dataTransfer: data });
  await fireEvent.drop(element, { dataTransfer: data });
}

describe("FileUpload", () => {
  it("picked files are checked: the accepted are listed, the others explained in an alert", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onUpdate = vi.fn();
    const onReject = vi.fn();
    const { container } = render(FileUpload, {
      props: { accept: ".pdf,image/*", maxSize: 1024, "onUpdate:modelValue": onUpdate, onReject },
    });
    await settle();
    await user.upload(input(container), [
      file("report.pdf", 100, "application/pdf"),
      file("setup.exe", 10),
      file("huge.png", 5000, "image/png"),
    ]);
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith([expect.objectContaining({ name: "report.pdf" })]);
    expect(onReject).toHaveBeenCalledTimes(1);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(
      "setup.exe is not an accepted file type: use .pdf or image files.",
    );
    expect(alert).toHaveTextContent("huge.png is 4.9 KB; the limit is 1 KB.");
    const list = screen.getByRole("list", { name: "Files" });
    expect(within(list).getByText("report.pdf")).toBeInTheDocument();
    expect(within(list).getByText("100 bytes")).toBeInTheDocument();
    await user.upload(input(container), [file("more.pdf", 10, "application/pdf")]);
    await settle();
    expect(alert).toHaveTextContent("");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("dropped files are added; the zone is marked while files are dragged over it", async () => {
    const onUpdate = vi.fn();
    render(FileUpload, { props: { maxFiles: 1, "onUpdate:modelValue": onUpdate } });
    await settle();
    const zone = screen.getByRole("group", { name: "Upload files" });
    await fireEvent.dragEnter(zone, { dataTransfer: { types: ["Files"], files: [] } });
    expect(zone).toHaveAttribute("data-dragging");
    await drop(zone, [file("a.txt", 1), file("b.txt", 1)]);
    await settle();
    expect(zone).not.toHaveAttribute("data-dragging");
    expect(onUpdate).toHaveBeenLastCalledWith([expect.objectContaining({ name: "a.txt" })]);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "b.txt was not added: only one file can be uploaded.",
    );
  });

  it("the button opens the file picker; single mode replaces the file", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container } = render(FileUpload, {
      props: {
        multiple: false,
        defaultValue: [file("old.txt", 1)],
        "onUpdate:modelValue": onUpdate,
      },
    });
    await settle();
    const click = vi.spyOn(input(container), "click");
    await user.click(screen.getByRole("button", { name: "Choose files" }));
    expect(click).toHaveBeenCalled();
    await user.upload(input(container), file("new.txt", 1));
    expect(onUpdate).toHaveBeenLastCalledWith([expect.objectContaining({ name: "new.txt" })]);
  });

  it("progress from the app: a progress bar per file, named after it", async () => {
    const files = [file("a.pdf", 1), file("b.pdf", 1)];
    const { rerender } = render(FileUpload, {
      props: { defaultValue: files, progress: { "a.pdf": 10 } },
    });
    await settle();
    expect(screen.getByRole("progressbar", { name: "Uploading a.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "10",
    );
    expect(screen.queryByRole("progressbar", { name: "Uploading b.pdf" })).toBeNull();
    await rerender({ progress: { "a.pdf": 100, "b.pdf": 55 } });
    await settle();
    expect(screen.getByRole("progressbar", { name: "Uploading b.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "55",
    );
  });

  it("a remove button removes its file and focus moves on; the keys are described", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(FileUpload, {
      props: {
        defaultValue: [file("a.txt", 1), file("b.txt", 1)],
        "onUpdate:modelValue": onUpdate,
      },
    });
    await settle();
    const list = screen.getByRole("list", { name: "Files" });
    expect(list).toHaveAccessibleDescription("Press Delete to remove the focused file.");
    await user.click(screen.getByRole("button", { name: "Remove a.txt" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith([expect.objectContaining({ name: "b.txt" })]);
    expect(document.activeElement).toHaveAttribute("data-file-name", "b.txt");
    await user.click(screen.getByRole("button", { name: "Remove b.txt" }));
    await settle();
    expect(screen.getByRole("button", { name: "Choose files" })).toHaveFocus();
    expect(list).not.toBeVisible();
  });

  it("labels, size, class and ui", async () => {
    const { container } = render(FileUpload, {
      props: {
        label: "Attachments",
        buttonLabel: "Browse",
        hint: "Drop them here, or",
        size: "lg",
        maxSize: 2048,
        defaultValue: [file("a.txt", 1)],
        ui: {
          dropzone: "d",
          button: "b",
          rules: "r",
          errors: "e",
          list: "l",
          item: "i",
          remove: "x",
        },
      },
      attrs: { class: "mine" },
    });
    await settle();
    expect(container.querySelector(".mild-file-upload")).toHaveClass(
      "mild-file-upload--lg",
      "mine",
    );
    expect(screen.getByRole("group", { name: "Attachments" })).toHaveClass("d");
    expect(screen.getByRole("group")).toHaveAccessibleDescription("up to 2 KB");
    expect(screen.getByRole("button", { name: "Browse" })).toHaveClass("b");
    expect(screen.getByText("Drop them here, or")).toBeInTheDocument();
    expect(container.querySelector(".mild-file-upload__rules")).toHaveClass("r");
    expect(screen.getByRole("alert")).toHaveClass("e");
    expect(screen.getByRole("list")).toHaveClass("l");
    expect(screen.getByRole("listitem")).toHaveClass("i");
    expect(screen.getByRole("button", { name: "Remove a.txt" })).toHaveClass("x");
  });
});
