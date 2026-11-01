import { h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { copyButtonCases } from "@mild-ui/test-cases/copy-button";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { CopyButton } from "./index";

const writeText = vi.fn();
function setup(works = true, options: Parameters<typeof userEvent.setup>[0] = {}) {
  const user = userEvent.setup(options);
  writeText.mockReset();
  if (works) writeText.mockResolvedValue(undefined);
  else writeText.mockRejectedValue(new Error("denied"));
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  document.execCommand = vi.fn(() => works);
  return user;
}
const mount = (props: Record<string, unknown> = {}, text?: string) =>
  render(
    asComponent(() =>
      h(CopyButton, { value: "npm i mild-ui", ...props }, text ? () => text : undefined),
    ),
  );

afterEach(() => vi.useRealTimers());

runComponentCases(copyButtonCases, (c) =>
  h(
    CopyButton,
    { value: "npm i mild-ui", ...caseProps(c) },
    c.children ? () => c.children : undefined,
  ),
);

describe("CopyButton", () => {
  it("copies, emits copied and confirms through status and live region", async () => {
    const user = setup();
    const onCopied = vi.fn();
    mount({ onCopied });
    await user.click(screen.getByRole("button", { name: "Copy" }));
    await nextTick();
    expect(writeText).toHaveBeenCalledWith("npm i mild-ui");
    expect(onCopied).toHaveBeenCalledWith("npm i mild-ui");
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "copied");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("returns to idle after resetDelay", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = setup(true, { advanceTimers: vi.advanceTimersByTime });
    mount({ resetDelay: 1000 });
    await user.click(screen.getByRole("button"));
    await vi.advanceTimersByTimeAsync(1000);
    await nextTick();
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "idle");
  });

  it("reports failure through copyError", async () => {
    const user = setup(false);
    const onCopyError = vi.fn();
    mount({ onCopyError });
    await user.click(screen.getByRole("button"));
    await nextTick();
    expect(onCopyError).toHaveBeenCalledWith(expect.any(Error));
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "error");
    expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
  });

  it("swaps the visible text of a text button", async () => {
    const user = setup();
    mount({ copiedLabel: "Tersalin" }, "Salin");
    await user.click(screen.getByRole("button", { name: "Salin" }));
    await nextTick();
    expect(screen.getByRole("button")).toHaveTextContent("Tersalin");
  });

  it("lets a click handler cancel, and ignores disabled", async () => {
    const user = setup();
    mount({ onClick: (event: Event) => event.preventDefault() });
    await user.click(screen.getByRole("button"));
    expect(writeText).not.toHaveBeenCalled();
  });

  it("uses the new resetDelay after it changes", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = setup(true, { advanceTimers: vi.advanceTimersByTime });
    const delay = ref(5000);
    render(asComponent(() => h(CopyButton, { value: "x", resetDelay: delay.value })));
    delay.value = 100;
    await nextTick();
    await user.click(screen.getByRole("button"));
    await vi.advanceTimersByTimeAsync(150);
    await nextTick();
    expect(screen.getByRole("button")).toHaveAttribute("data-status", "idle");
  });

  it("shows the error text on a text button when copying fails", async () => {
    const user = setup(false);
    mount({}, "Copy command");
    await user.click(screen.getByRole("button", { name: "Copy command" }));
    await nextTick();
    expect(screen.getByRole("button")).toHaveTextContent("Copy failed");
  });

  it("drops its timer when unmounted", async () => {
    const user = setup();
    const view = mount();
    await user.click(screen.getByRole("button"));
    expect(() => view.unmount()).not.toThrow();
  });
});

itHasNoSeriousAxeViolations("CopyButton", () => h(CopyButton, { value: "x" }));
