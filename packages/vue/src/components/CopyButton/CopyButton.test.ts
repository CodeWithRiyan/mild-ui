import { nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./index";
import { copyButtonCases } from "@mild-ui/test-cases/copy-button";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(copyButtonCases, rendererFor(copyButtonCases));

const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const settle = async () => {
  for (let i = 0; i < 4; i++) await nextTick();
};

afterEach(() => {
  if (original) Object.defineProperty(navigator, "clipboard", original);
});

describe("CopyButton", () => {
  it("copies the value, says Copied politely, then goes back", async () => {
    const writeText = vi.fn(async () => {});
    const onCopy = vi.fn();
    render(CopyButton, { props: { value: "npm i @mild-ui/vue", resetAfter: 50, onCopy } });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    screen.getByRole("button", { name: "Copy" }).click();
    await vi.waitFor(() => expect(onCopy).toHaveBeenCalledWith("npm i @mild-ui/vue"));
    await settle();
    expect(writeText).toHaveBeenCalledWith("npm i @mild-ui/vue");
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Copied");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "copied");
    await new Promise((resolve) => setTimeout(resolve, 80));
    await settle();
    expect(status).toHaveTextContent("");
  });

  it("a blocked clipboard: a clear message, and error", async () => {
    const onError = vi.fn();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new DOMException("denied", "NotAllowedError");
        },
      },
    });
    render(CopyButton, { props: { value: "x", onError, ui: { root: "r", status: "s" } } });
    screen.getByRole("button").click();
    await vi.waitFor(() => expect(onError).toHaveBeenCalled());
    await settle();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "blocked" }));
    expect(screen.getByRole("status")).toHaveTextContent(/blocked the clipboard/);
    expect(screen.getByRole("status")).toHaveClass("s");
    expect(screen.getByRole("status").parentElement).toHaveClass("mild-copy-button", "r");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "error");
  });

  it("a slot, a label, size and class", async () => {
    const user = userEvent.setup();
    const { unmount } = render(CopyButton, {
      props: { value: "x", label: "Copy the link", size: "sm" },
      attrs: { class: "mine" },
    });
    const button = screen.getByRole("button", { name: "Copy the link" });
    expect(button).toHaveClass("mild-copy-button__button", "mine");
    expect(button.parentElement).toHaveClass("mild-copy-button--sm");
    unmount();
    render(CopyButton, {
      props: { value: "y", copiedLabel: "Link copied" },
      slots: { default: () => "Copy link" },
    });
    await user.click(screen.getByRole("button", { name: "Copy link" }));
    await vi.waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Link copied"));
    expect(await navigator.clipboard.readText()).toBe("y");
  });
});
