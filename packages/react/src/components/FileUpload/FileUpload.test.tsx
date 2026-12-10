import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FileUpload } from "./FileUpload";

const file = (name: string, size: number, type = "") =>
  new File([new Uint8Array(size)], name, { type });

const input = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="file"]')!;

function drop(element: Element, files: File[]) {
  const data = { types: ["Files"], files, dropEffect: "none" };
  fireEvent.dragEnter(element, { dataTransfer: data });
  fireEvent.dragOver(element, { dataTransfer: data });
  fireEvent.drop(element, { dataTransfer: data });
}

describe("FileUpload", () => {
  it("picked files are checked: the accepted are listed, the others explained in an alert", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onValueChange = vi.fn();
    const onReject = vi.fn();
    const { container } = render(
      <FileUpload
        accept=".pdf,image/*"
        maxSize={1024}
        onValueChange={onValueChange}
        onReject={onReject}
      />,
    );
    await user.upload(input(container), [
      file("report.pdf", 100, "application/pdf"),
      file("setup.exe", 10),
      file("huge.png", 5000, "image/png"),
    ]);
    expect(onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "report.pdf" }),
    ]);
    expect(onReject).toHaveBeenCalledTimes(1);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(
      "setup.exe is not an accepted file type: use .pdf or image files.",
    );
    expect(alert).toHaveTextContent("huge.png is 4.9 KB; the limit is 1 KB.");
    const list = screen.getByRole("list", { name: "Files" });
    expect(within(list).getByText("report.pdf")).toBeInTheDocument();
    expect(within(list).getByText("100 bytes")).toBeInTheDocument();
    // The next pick replaces the messages.
    await user.upload(input(container), [file("more.pdf", 10, "application/pdf")]);
    expect(alert).toHaveTextContent("");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("dropped files are added; the zone is marked while files are dragged over it", () => {
    const onValueChange = vi.fn();
    render(<FileUpload onValueChange={onValueChange} maxFiles={1} />);
    const zone = screen.getByRole("group", { name: "Upload files" });
    fireEvent.dragEnter(zone, { dataTransfer: { types: ["Files"], files: [] } });
    expect(zone).toHaveAttribute("data-dragging");
    drop(zone, [file("a.txt", 1), file("b.txt", 1)]);
    expect(zone).not.toHaveAttribute("data-dragging");
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ name: "a.txt" })]);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "b.txt was not added: only one file can be uploaded.",
    );
  });

  it("the button opens the file picker; single mode replaces the file", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <FileUpload
        multiple={false}
        defaultValue={[file("old.txt", 1)]}
        onValueChange={onValueChange}
      />,
    );
    const click = vi.spyOn(input(container), "click");
    await user.click(screen.getByRole("button", { name: "Choose files" }));
    expect(click).toHaveBeenCalled();
    await user.upload(input(container), file("new.txt", 1));
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ name: "new.txt" })]);
  });

  it("progress from the app: a progress bar per file, named after it", () => {
    const files = [file("a.pdf", 1), file("b.pdf", 1)];
    const { rerender } = render(<FileUpload defaultValue={files} progress={{ "a.pdf": 10 }} />);
    expect(screen.getByRole("progressbar", { name: "Uploading a.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "10",
    );
    expect(screen.queryByRole("progressbar", { name: "Uploading b.pdf" })).toBeNull();
    rerender(<FileUpload defaultValue={files} progress={{ "a.pdf": 100, "b.pdf": 55 }} />);
    expect(screen.getByRole("progressbar", { name: "Uploading a.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.getByRole("progressbar", { name: "Uploading b.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "55",
    );
  });

  it("a remove button removes its file and focus moves on; the keys are described", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FileUpload
        defaultValue={[file("a.txt", 1), file("b.txt", 1)]}
        onValueChange={onValueChange}
      />,
    );
    const list = screen.getByRole("list", { name: "Files" });
    expect(list).toHaveAccessibleDescription("Press Delete to remove the focused file.");
    await user.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(onValueChange).toHaveBeenLastCalledWith([expect.objectContaining({ name: "b.txt" })]);
    expect(document.activeElement).toHaveAttribute("data-file-name", "b.txt");
    await user.click(screen.getByRole("button", { name: "Remove b.txt" }));
    expect(screen.getByRole("button", { name: "Choose files" })).toHaveFocus();
    expect(list).not.toBeVisible();
  });

  it("labels, size, ref, className and ui", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <FileUpload
        ref={ref}
        label="Attachments"
        buttonLabel="Browse"
        hint="Drop them here, or"
        size="lg"
        maxSize={2048}
        className="mine"
        defaultValue={[file("a.txt", 1)]}
        ui={{
          dropzone: "d",
          button: "b",
          rules: "r",
          errors: "e",
          list: "l",
          item: "i",
          remove: "x",
        }}
      />,
    );
    expect(ref.current).toHaveClass("mild-file-upload", "mild-file-upload--lg", "mine");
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
