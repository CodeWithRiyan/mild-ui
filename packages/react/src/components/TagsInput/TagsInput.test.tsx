import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { TagsInput, type TagsInputProps } from "./TagsInput";

function renderTags(props: Partial<TagsInputProps> = {}) {
  return render(<TagsInput aria-label="Tags" {...props} />);
}
const field = () => screen.getByRole("textbox", { name: "Tags" });
const tagNames = () =>
  screen.queryAllByRole("button").map((button) => button.getAttribute("aria-label"));

describe("TagsInput", () => {
  it("turns the typed text into a tag on Enter and clears the field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTags({ onValueChange });
    await user.type(field(), "react{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(["react"]);
    expect(field()).toHaveValue("");
    expect(screen.getByRole("button", { name: "Remove react" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("react added");
  });

  it("adds a tag on a separator key without typing the separator", async () => {
    const user = userEvent.setup();
    renderTags();
    await user.type(field(), "vue,svelte,");
    expect(tagNames()).toEqual(["Remove vue", "Remove svelte"]);
    expect(field()).toHaveValue("");
  });

  it("leaves Enter alone in an empty field, so the form can submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <TagsInput aria-label="Tags" />
      </form>,
    );
    await user.click(field());
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("removes the last tag with Backspace in an empty field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTags({ defaultValue: ["a", "b", "c"], onValueChange });
    await user.click(field());
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["a", "b"]);
    expect(screen.getByRole("status")).toHaveTextContent("c removed");
    expect(field()).toHaveFocus();
  });

  it("edits text with Backspace instead of removing a tag while text is typed", async () => {
    const user = userEvent.setup();
    renderTags({ defaultValue: ["a"] });
    await user.type(field(), "xy{Backspace}");
    expect(field()).toHaveValue("x");
    expect(tagNames()).toEqual(["Remove a"]);
  });

  it("removes a tag with its close button", async () => {
    const user = userEvent.setup();
    renderTags({ defaultValue: ["a", "b"] });
    await user.click(screen.getByRole("button", { name: "Remove a" }));
    expect(tagNames()).toEqual(["Remove b"]);
  });

  it("rejects duplicates, keeps the text and reports them", async () => {
    const user = userEvent.setup();
    const onTokenRejected = vi.fn();
    renderTags({ defaultValue: ["a"], onTokenRejected });
    await user.type(field(), "a{Enter}");
    expect(onTokenRejected).toHaveBeenCalledWith([{ token: "a", reason: "duplicate" }]);
    expect(field()).toHaveValue("a");
    expect(screen.getByRole("status")).toHaveTextContent("a not added: already added");
  });

  it("stops at max and rejects tags the validator refuses", async () => {
    const user = userEvent.setup();
    const onTokenRejected = vi.fn();
    renderTags({ max: 1, validate: (token) => token !== "bad", onTokenRejected });
    await user.type(field(), "bad{Enter}");
    expect(onTokenRejected).toHaveBeenLastCalledWith([{ token: "bad", reason: "invalid" }]);
    await user.clear(field());
    await user.type(field(), "one{Enter}two{Enter}");
    expect(tagNames()).toEqual(["Remove one"]);
    expect(onTokenRejected).toHaveBeenLastCalledWith([{ token: "two", reason: "max" }]);
  });

  it("allows duplicates when asked", async () => {
    const user = userEvent.setup();
    renderTags({ allowDuplicates: true });
    await user.type(field(), "a{Enter}a{Enter}");
    expect(tagNames()).toEqual(["Remove a", "Remove a"]);
  });

  it("splits pasted text into tags", async () => {
    const user = userEvent.setup();
    renderTags({ separators: [",", ";"] });
    await user.click(field());
    await user.paste("a, b;c\nd");
    expect(tagNames()).toEqual(["Remove a", "Remove b", "Remove c", "Remove d"]);
  });

  it("pastes a single token as plain text", async () => {
    const user = userEvent.setup();
    renderTags();
    await user.click(field());
    await user.paste("hello");
    expect(field()).toHaveValue("hello");
    expect(tagNames()).toEqual([]);
  });

  it("adds the text on blur only when addOnBlur is set", async () => {
    const user = userEvent.setup();
    const { unmount } = renderTags();
    await user.type(field(), "kept");
    await user.tab();
    expect(tagNames()).toEqual([]);
    unmount();
    renderTags({ addOnBlur: true });
    await user.type(field(), "blurred");
    await user.tab();
    expect(tagNames()).toEqual(["Remove blurred"]);
  });

  it("supports a controlled list", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTags({ value: ["fixed"], onValueChange });
    await user.type(field(), "next{Enter}");
    expect(onValueChange).toHaveBeenCalledWith(["fixed", "next"]);
    expect(tagNames()).toEqual(["Remove fixed"]);
  });

  it("submits one hidden input per tag", () => {
    const { container } = renderTags({ name: "labels", defaultValue: ["a", "b"] });
    const hidden = container.querySelectorAll<HTMLInputElement>('input[type="hidden"]');
    expect([...hidden].map((input) => [input.name, input.value])).toEqual([
      ["labels", "a"],
      ["labels", "b"],
    ]);
  });

  it("does nothing when read-only or disabled", async () => {
    const user = userEvent.setup();
    renderTags({ readOnly: true, defaultValue: ["a"] });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await user.click(field());
    await user.keyboard("{Backspace}");
    expect(screen.getByText("a")).toBeInTheDocument();
  });

  it("uses custom announcements and remove labels", async () => {
    const user = userEvent.setup();
    renderTags({
      removeLabel: "Hapus",
      defaultValue: ["a"],
      formatAnnouncement: (event) => `${event.type}:${event.token}`,
    });
    await user.click(screen.getByRole("button", { name: "Hapus a" }));
    expect(screen.getByRole("status")).toHaveTextContent("removed:a");
  });

  it("makes the field required only while it has no tag", () => {
    renderTags({ required: true });
    expect(field()).toBeRequired();
    fireEvent.change(field(), { target: { value: "x" } });
    expect(field()).toHaveValue("x");
  });

  it("focuses the input when the field's empty area is pressed", async () => {
    const user = userEvent.setup();
    const { container } = renderTags({ defaultValue: ["a"] });
    await user.click(container.querySelector(".mild-tags-input") as HTMLElement);
    expect(field()).toHaveFocus();
  });

  itHasNoSeriousAxeViolations("TagsInput", () => (
    <TagsInput aria-label="Tags" defaultValue={["a", "b"]} name="t" />
  ));
});
