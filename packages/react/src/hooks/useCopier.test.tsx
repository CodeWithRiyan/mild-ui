import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useCopier } from "./useCopier";

describe("useCopier", () => {
  it("copies, then reports the status", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    const { result } = renderHook(() => useCopier({ onCopy }));
    await act(async () => {
      expect(await result.current.copy("x")).toBe(true);
    });
    expect(result.current.status).toBe("copied");
    expect(onCopy).toHaveBeenCalledWith("x");
  });

  it("does nothing after unmount", async () => {
    const { result, unmount } = renderHook(() => useCopier({}));
    const { copy } = result.current;
    unmount();
    expect(await copy("x")).toBe(false);
  });

  it("recreates the copier when resetDelay changes", () => {
    const { rerender } = renderHook(({ delay }) => useCopier({ resetDelay: delay }), {
      initialProps: { delay: 100 },
    });
    expect(() => rerender({ delay: 200 })).not.toThrow();
  });
});
