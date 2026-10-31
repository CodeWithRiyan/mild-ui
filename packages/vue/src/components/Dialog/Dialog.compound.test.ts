import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { asComponent } from "../../test-utils/render";
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./index";

describe("Dialog compound aliases", () => {
  it("points each alias at its flat export", () => {
    expect(Dialog.Content).toBe(DialogContent);
    expect(Dialog.Header).toBe(DialogHeader);
    expect(Dialog.Title).toBe(DialogTitle);
    expect(Dialog.Description).toBe(DialogDescription);
    expect(Dialog.Body).toBe(DialogBody);
    expect(Dialog.Footer).toBe(DialogFooter);
    expect(Dialog.CloseButton).toBe(DialogCloseButton);
  });

  it("renders a named dialog through the dotted names", async () => {
    render(
      asComponent(() =>
        h(Dialog, { open: true }, () =>
          h(Dialog.Content, null, () => [
            h(Dialog.Header, null, () => [
              h(Dialog.Title, null, () => "Edit profile"),
              h(Dialog.CloseButton),
            ]),
            h(Dialog.Description, null, () => "Make changes."),
            h(Dialog.Body, null, () => "Body"),
            h(Dialog.Footer, null, () => "Footer"),
          ]),
        ),
      ),
    );
    await nextTick();
    await nextTick();
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toBeInTheDocument();
  });

  it("throws a clear error when a part is used outside Dialog", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(Dialog.Content))).toThrow(
      "<DialogContent> must be rendered inside <Dialog> or <AlertDialog>.",
    );
    warn.mockRestore();
  });
});
