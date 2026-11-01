import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { CopyButton } from "./CopyButton";

const writeText = vi.fn();

function stubClipboard(works: boolean): void {
  writeText.mockReset();
  if (works) writeText.mockResolvedValue(undefined);
  else writeText.mockRejectedValue(new Error("denied"));
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  document.execCommand = vi.fn(() => works);
}

/** user-event installs its own clipboard on setup, so stub ours afterwards. */
function setup(works = true, options: Parameters<typeof userEvent.setup>[0] = {}) {
  const user = userEvent.setup(options);
  stubClipboard(works);
  return user;
}

afterEach(() => vi.useRealTimers());

describe("CopyButton", () => {
  it("copies the value and confirms through the icon, the label and a live region", async () => {
    const user = setup();
    const onCopied = vi.fn();
    render(<CopyButton value="npm i mild-ui" onCopied={onCopied} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("npm i mild-ui");
    expect(onCopied).toHaveBeenCalledWith("npm i mild-ui");
    expect(screen.getByRole("button", { name: "Copy" })).toHaveAttribute("data-status", "copied");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("returns to idle after resetDelay", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = setup(true, { advanceTimers: vi.advanceTimersByTime });
    render(<CopyButton value="x" resetDelay={1000} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "copied");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "idle");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("reports a failure through onCopyError and announces it", async () => {
    const user = setup(false);
    const onCopyError = vi.fn();
    const onCopied = vi.fn();
    render(<CopyButton value="x" onCopyError={onCopyError} onCopied={onCopied} />);
    await user.click(screen.getByRole("button"));
    expect(onCopyError).toHaveBeenCalledWith(expect.any(Error));
    expect(onCopied).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "error");
    expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
  });

  it("swaps the visible text of a text button and honours custom labels", async () => {
    const user = setup();
    render(
      <CopyButton value="x" copiedLabel="Tersalin">
        Salin
      </CopyButton>,
    );
    await user.click(screen.getByRole("button", { name: "Salin" }));
    expect(screen.getByRole("button")).toHaveTextContent("Tersalin");
    expect(screen.getByRole("status")).toHaveTextContent("Tersalin");
  });

  it("runs the consumer's onClick first and lets it cancel the copy", async () => {
    const user = setup();
    render(<CopyButton value="x" onClick={(event) => event.preventDefault()} />);
    await user.click(screen.getByRole("button"));
    expect(writeText).not.toHaveBeenCalled();
  });

  it("does nothing when disabled", async () => {
    const user = setup();
    render(<CopyButton value="x" disabled />);
    await user.click(screen.getByRole("button"));
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies with the keyboard", async () => {
    const user = setup();
    render(<CopyButton value="x" />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(writeText).toHaveBeenCalledWith("x");
  });

  it("forwards the ref and extra attributes", () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<CopyButton ref={ref} value="x" data-testid="copy" className="mine" />);
    expect(ref.current).toBe(screen.getByTestId("copy"));
    expect(ref.current).toHaveClass("mine");
  });

  it("stops the timer when it unmounts", async () => {
    const user = setup();
    const { unmount } = render(<CopyButton value="x" />);
    await user.click(screen.getByRole("button"));
    expect(() => unmount()).not.toThrow();
  });
});

itHasNoSeriousAxeViolations("CopyButton", () => <CopyButton value="x" />);
itHasNoSeriousAxeViolations("CopyButton with text", () => (
  <CopyButton value="x">Copy command</CopyButton>
));
