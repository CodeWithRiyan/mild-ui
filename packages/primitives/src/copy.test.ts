import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyText, createCopier } from "./copy";

const writeText = vi.fn();

function stubClipboard(available: boolean): void {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: available ? { writeText } : undefined,
  });
}
function stubExecCommand(result: boolean | Error): void {
  document.execCommand = vi.fn(() => {
    if (result instanceof Error) throw result;
    return result;
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  stubClipboard(true);
  stubExecCommand(true);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("copyText", () => {
  it("writes through the async clipboard API", async () => {
    await copyText("hello");
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(document.execCommand).not.toHaveBeenCalled();
  });

  it("falls back to execCommand when the API is missing, and cleans up", async () => {
    stubClipboard(false);
    await copyText("hello");
    expect(document.execCommand).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("falls back to execCommand when the API rejects", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    await copyText("hello");
    expect(document.execCommand).toHaveBeenCalledWith("copy");
  });

  it("restores focus after the fallback", async () => {
    stubClipboard(false);
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    await copyText("hello");
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it("rejects when every route fails", async () => {
    stubClipboard(false);
    stubExecCommand(false);
    await expect(copyText("hello")).rejects.toThrow("Failed to copy to the clipboard");
    stubExecCommand(new Error("blocked"));
    await expect(copyText("hello")).rejects.toThrow("Failed to copy to the clipboard");
  });
});

describe("createCopier", () => {
  it("reports copied, then resets after the delay", async () => {
    const onStatusChange = vi.fn();
    const onCopy = vi.fn();
    const copier = createCopier({ resetDelay: 500, onStatusChange, onCopy });
    await expect(copier.copy("x")).resolves.toBe(true);
    expect(copier.getStatus()).toBe("copied");
    expect(onCopy).toHaveBeenCalledWith("x");
    expect(onStatusChange).toHaveBeenLastCalledWith("copied");
    vi.advanceTimersByTime(499);
    expect(copier.getStatus()).toBe("copied");
    vi.advanceTimersByTime(1);
    expect(copier.getStatus()).toBe("idle");
    expect(onStatusChange).toHaveBeenLastCalledWith("idle");
  });

  it("restarts the timer on a second copy", async () => {
    const onStatusChange = vi.fn();
    const copier = createCopier({ resetDelay: 500, onStatusChange });
    await copier.copy("x");
    vi.advanceTimersByTime(400);
    await copier.copy("y");
    vi.advanceTimersByTime(400);
    expect(copier.getStatus()).toBe("copied");
    vi.advanceTimersByTime(100);
    expect(copier.getStatus()).toBe("idle");
    expect(onStatusChange).toHaveBeenCalledTimes(2);
  });

  it("reports the error, then resets, when copying fails", async () => {
    stubClipboard(false);
    stubExecCommand(false);
    const onError = vi.fn();
    const copier = createCopier({ onError, resetDelay: 500 });
    await expect(copier.copy("x")).resolves.toBe(false);
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(copier.getStatus()).toBe("error");
    vi.advanceTimersByTime(500);
    expect(copier.getStatus()).toBe("idle");
  });

  it("replaces a confirmation with the error when a later copy fails", async () => {
    const onStatusChange = vi.fn();
    const copier = createCopier({ onStatusChange });
    await copier.copy("x");
    stubClipboard(false);
    stubExecCommand(false);
    await copier.copy("y");
    expect(onStatusChange.mock.calls.map(([status]) => status)).toEqual(["copied", "error"]);
  });

  it("uses a two second default delay and survives missing callbacks", async () => {
    const copier = createCopier();
    await copier.copy("x");
    vi.advanceTimersByTime(1999);
    expect(copier.getStatus()).toBe("copied");
    vi.advanceTimersByTime(1);
    expect(copier.getStatus()).toBe("idle");
  });

  it("destroy drops the timer and ignores later copies", async () => {
    const onStatusChange = vi.fn();
    const copier = createCopier({ onStatusChange });
    await copier.copy("x");
    copier.destroy();
    vi.advanceTimersByTime(5000);
    expect(onStatusChange).toHaveBeenCalledTimes(1);
    await expect(copier.copy("z")).resolves.toBe(false);
  });

  it("ignores a copy that finishes after destroy", async () => {
    const onStatusChange = vi.fn();
    const copier = createCopier({ onStatusChange });
    const pending = copier.copy("x");
    copier.destroy();
    await expect(pending).resolves.toBe(false);
    expect(onStatusChange).not.toHaveBeenCalled();
  });

  it("ignores a failure that arrives after destroy", async () => {
    stubClipboard(false);
    stubExecCommand(false);
    const onError = vi.fn();
    const copier = createCopier({ onError });
    const pending = copier.copy("x");
    copier.destroy();
    await expect(pending).resolves.toBe(false);
    expect(onError).not.toHaveBeenCalled();
  });
});
