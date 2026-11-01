import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { tagsInputCases } from "@mild-ui/test-cases/tags-input";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import { TagsInput } from "./index";

const tags = (props: Record<string, unknown> = {}) =>
  h(TagsInput, { "aria-label": "Tags", ...props });
async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => tags(props)));
  await nextTick();
  return view;
}
const field = () => screen.getByRole("textbox", { name: "Tags" });
const tagNames = () =>
  screen.queryAllByRole("button").map((button) => button.getAttribute("aria-label"));

runComponentCases(tagsInputCases, (c) => h(TagsInput, { "aria-label": "Tags", ...caseProps(c) }));

describe("TagsInput", () => {
  it("turns the typed text into a tag on Enter and clears the field", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ "onUpdate:modelValue": onUpdate });
    await user.type(field(), "vue{Enter}");
    expect(onUpdate).toHaveBeenCalledWith(["vue"]);
    expect(field()).toHaveValue("");
    expect(screen.getByRole("button", { name: "Remove vue" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("vue added");
  });

  it("adds a tag on a separator key without typing the separator", async () => {
    const user = userEvent.setup();
    await mount();
    await user.type(field(), "vue,svelte,");
    expect(tagNames()).toEqual(["Remove vue", "Remove svelte"]);
    expect(field()).toHaveValue("");
  });

  it("leaves Enter alone in an empty field, so the form can submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(asComponent(() => h("form", { onSubmit }, [tags()])));
    await nextTick();
    await user.click(field());
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("removes the last tag with Backspace in an empty field", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ defaultValue: ["a", "b", "c"], "onUpdate:modelValue": onUpdate });
    await user.click(field());
    await user.keyboard("{Backspace}");
    expect(onUpdate).toHaveBeenLastCalledWith(["a", "b"]);
    expect(screen.getByRole("status")).toHaveTextContent("c removed");
    expect(field()).toHaveFocus();
  });

  it("edits text with Backspace instead of removing a tag while text is typed", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: ["a"] });
    await user.type(field(), "xy{Backspace}");
    expect(field()).toHaveValue("x");
    expect(tagNames()).toEqual(["Remove a"]);
  });

  it("removes a tag with its close button", async () => {
    const user = userEvent.setup();
    await mount({ defaultValue: ["a", "b"] });
    await user.click(screen.getByRole("button", { name: "Remove a" }));
    expect(tagNames()).toEqual(["Remove b"]);
  });

  it("rejects duplicates, keeps the text and reports them", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn();
    await mount({ defaultValue: ["a"], onReject });
    await user.type(field(), "a{Enter}");
    expect(onReject).toHaveBeenCalledWith([{ token: "a", reason: "duplicate" }]);
    expect(field()).toHaveValue("a");
    expect(screen.getByRole("status")).toHaveTextContent("a not added: already added");
  });

  it("stops at max and rejects tags the validator refuses", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn();
    await mount({ max: 1, validate: (token: string) => token !== "bad", onReject });
    await user.type(field(), "bad{Enter}");
    expect(onReject).toHaveBeenLastCalledWith([{ token: "bad", reason: "invalid" }]);
    await user.clear(field());
    await user.type(field(), "one{Enter}two{Enter}");
    expect(tagNames()).toEqual(["Remove one"]);
    expect(onReject).toHaveBeenLastCalledWith([{ token: "two", reason: "max" }]);
  });

  it("allows duplicates when asked", async () => {
    const user = userEvent.setup();
    await mount({ allowDuplicates: true });
    await user.type(field(), "a{Enter}a{Enter}");
    expect(tagNames()).toEqual(["Remove a", "Remove a"]);
  });

  it("splits pasted text into tags, but pastes a single token as text", async () => {
    const user = userEvent.setup();
    await mount({ separators: [",", ";"] });
    await user.click(field());
    await user.paste("hello");
    expect(field()).toHaveValue("hello");
    await user.clear(field());
    await user.paste("a, b;c\nd");
    expect(tagNames()).toEqual(["Remove a", "Remove b", "Remove c", "Remove d"]);
  });

  it("adds the text on blur only when addOnBlur is set", async () => {
    const user = userEvent.setup();
    const { unmount } = await mount();
    await user.type(field(), "kept");
    await user.tab();
    expect(tagNames()).toEqual([]);
    unmount();
    await mount({ addOnBlur: true });
    await user.type(field(), "blurred");
    await user.tab();
    expect(tagNames()).toEqual(["Remove blurred"]);
  });

  it("supports a controlled list", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ modelValue: ["fixed"], "onUpdate:modelValue": onUpdate });
    await user.type(field(), "next{Enter}");
    expect(onUpdate).toHaveBeenCalledWith(["fixed", "next"]);
    expect(tagNames()).toEqual(["Remove fixed"]);
  });

  it("submits one hidden input per tag", async () => {
    const { container } = await mount({ name: "labels", defaultValue: ["a", "b"] });
    const hidden = container.querySelectorAll<HTMLInputElement>('input[type="hidden"]');
    expect([...hidden].map((input) => [input.name, input.value])).toEqual([
      ["labels", "a"],
      ["labels", "b"],
    ]);
  });

  it("does nothing when read-only", async () => {
    const user = userEvent.setup();
    await mount({ readOnly: true, defaultValue: ["a"] });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await user.click(field());
    await user.keyboard("{Backspace}");
    expect(screen.getByText("a")).toBeInTheDocument();
  });

  it("uses custom announcements and remove labels, and class goes on the field", async () => {
    const user = userEvent.setup();
    const { container } = await mount({
      removeLabel: "Hapus",
      defaultValue: ["a"],
      class: "mine",
      formatAnnouncement: (event: { type: string; token: string }) =>
        `${event.type}:${event.token}`,
    });
    expect(container.firstElementChild).toHaveClass("mine");
    await user.click(screen.getByRole("button", { name: "Hapus a" }));
    expect(screen.getByRole("status")).toHaveTextContent("removed:a");
  });

  it("focuses the input when the field's empty area is pressed", async () => {
    const user = userEvent.setup();
    const { container } = await mount({ defaultValue: ["a"], required: true });
    expect(field()).not.toBeRequired();
    await user.click(container.querySelector(".mild-tags-input") as HTMLElement);
    expect(field()).toHaveFocus();
  });
});

itHasNoSeriousAxeViolations("TagsInput", () => tags({ defaultValue: ["a", "b"], name: "t" }));
