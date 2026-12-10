import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./CopyButton";

const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
  vi.useRealTimers();
  if (original) Object.defineProperty(navigator, "clipboard", original);
});

describe("CopyButton", () => {
  it("copies the value, says Copied politely, then goes back", async () => {
    const writeText = vi.fn(async () => {});
    const onCopy = vi.fn();
    render(<CopyButton value="npm i @mild-ui/react" resetAfter={50} onCopy={onCopy} />);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    await act(async () => screen.getByRole("button", { name: "Copy" }).click());
    expect(writeText).toHaveBeenCalledWith("npm i @mild-ui/react");
    expect(onCopy).toHaveBeenCalledWith("npm i @mild-ui/react");
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Copied");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "copied");
    await act(async () => new Promise((resolve) => setTimeout(resolve, 80)));
    expect(status).toHaveTextContent("");
  });

  it("a blocked clipboard: a clear message, and onError", async () => {
    const onError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new DOMException("denied", "NotAllowedError");
        },
      },
    });
    render(<CopyButton value="x" onError={onError} ui={{ root: "r", status: "s" }} />);
    await act(async () => screen.getByRole("button").click());
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "blocked" }));
    expect(screen.getByRole("status")).toHaveTextContent(/blocked the clipboard/);
    expect(screen.getByRole("status")).toHaveClass("s");
    expect(screen.getByRole("status").parentElement).toHaveClass("mild-copy-button", "r");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "error");
  });

  it("no clipboard (an insecure page): says so", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    render(<CopyButton value="x" />);
    await act(async () => screen.getByRole("button").click());
    expect(screen.getByRole("status")).toHaveTextContent(/needs https/);
  });

  it("children, a label, size, ref and className", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLButtonElement>();
    const { rerender } = render(
      <CopyButton ref={ref} value="x" label="Copy the link" size="sm" className="mine" />,
    );
    expect(ref.current).toBe(screen.getByRole("button", { name: "Copy the link" }));
    expect(ref.current).toHaveClass("mild-copy-button__button", "mine");
    expect(ref.current?.parentElement).toHaveClass("mild-copy-button--sm");
    rerender(
      <CopyButton value="y" copiedLabel="Link copied">
        Copy link
      </CopyButton>,
    );
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(screen.getByRole("status")).toHaveTextContent("Link copied");
    expect(await navigator.clipboard.readText()).toBe("y");
  });
});
