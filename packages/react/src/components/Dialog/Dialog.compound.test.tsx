import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./Dialog";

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

  it("renders a named dialog through the dotted names", () => {
    render(
      <Dialog open onOpenChange={() => {}}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Edit profile</Dialog.Title>
            <Dialog.CloseButton />
          </Dialog.Header>
          <Dialog.Description>Make changes.</Dialog.Description>
          <Dialog.Body>Body</Dialog.Body>
          <Dialog.Footer>Footer</Dialog.Footer>
        </Dialog.Content>
      </Dialog>,
    );
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toBeInTheDocument();
  });

  it("throws a clear error when a part is used outside Dialog", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Dialog.Content />)).toThrow(
      "<DialogContent> must be rendered inside <Dialog> or <AlertDialog>.",
    );
    error.mockRestore();
  });

  it("keeps the root's display name", () => {
    expect(Dialog.displayName).toBe("Dialog");
  });
});
