import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClipboardError, copyText, createCopyButton } from "./clipboard";

const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");

function setClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined,
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  if (original) Object.defineProperty(navigator, "clipboard", original);
  else delete (navigator as { clipboard?: unknown }).clipboard;
  document.body.innerHTML = "";
});

describe("copyText", () => {
  it("writes the text", async () => {
    const writeText = vi.fn(async () => {});
    setClipboard(writeText);
    await copyText("hello");
    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("no clipboard API: unavailable, with what to do instead", async () => {
    setClipboard(undefined);
    const error = await copyText("x").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ClipboardError);
    expect((error as ClipboardError).reason).toBe("unavailable");
    expect((error as ClipboardError).message).toMatch(/copy it yourself/);
  });

  it("a refused write: blocked, keeping the cause", async () => {
    const cause = new DOMException("Denied", "NotAllowedError");
    setClipboard(async () => {
      throw cause;
    });
    const error = (await copyText("x").catch((caught: unknown) => caught)) as ClipboardError;
    expect(error.reason).toBe("blocked");
    expect(error.name).toBe("ClipboardError");
    expect(error.message).toMatch(/blocked the clipboard/);
    expect((error as { cause?: unknown }).cause).toBe(cause);
  });

  it("without a navigator (a server)", async () => {
    vi.stubGlobal("navigator", undefined);
    const error = (await copyText("x").catch((caught: unknown) => caught)) as ClipboardError;
    vi.unstubAllGlobals();
    expect(error.reason).toBe("unavailable");
  });
});

describe("createCopyButton", () => {
  it("a click copies, reports copied, then idle again", async () => {
    setClipboard(async () => {});
    document.body.innerHTML = `<button>Copy</button>`;
    const button = document.querySelector("button")!;
    const onStatusChange = vi.fn();
    const instance = createCopyButton({
      button,
      getText: () => "npm i",
      resetAfter: 1000,
      onStatusChange,
    });
    button.click();
    await vi.waitFor(() => expect(onStatusChange).toHaveBeenCalledWith("copied", null));
    expect(instance.getStatus()).toBe("copied");
    await instance.copy();
    vi.advanceTimersByTime(1000);
    expect(onStatusChange).toHaveBeenLastCalledWith("idle", null);
    instance.destroy();
    button.click();
    expect(onStatusChange).toHaveBeenCalledTimes(3);
  });

  it("an error stays until the next try", async () => {
    setClipboard(async () => {
      throw new Error("no");
    });
    document.body.innerHTML = `<button>Copy</button>`;
    const button = document.querySelector("button")!;
    const onStatusChange = vi.fn();
    const instance = createCopyButton({ button, getText: () => "x", onStatusChange });
    await instance.copy();
    expect(onStatusChange).toHaveBeenLastCalledWith("error", expect.any(ClipboardError));
    vi.advanceTimersByTime(5000);
    expect(instance.getStatus()).toBe("error");
    // Destroyed while copying: no report afterwards.
    const pending = instance.copy();
    instance.destroy();
    await pending;
    expect(onStatusChange).toHaveBeenCalledTimes(1);
  });

  it("a copy that ends after destroy reports nothing", async () => {
    setClipboard(async () => {});
    document.body.innerHTML = `<button>Copy</button>`;
    const onStatusChange = vi.fn();
    const instance = createCopyButton({
      button: document.querySelector("button")!,
      getText: () => "x",
      onStatusChange,
    });
    const pending = instance.copy();
    instance.destroy();
    await pending;
    expect(onStatusChange).not.toHaveBeenCalled();
  });
});
