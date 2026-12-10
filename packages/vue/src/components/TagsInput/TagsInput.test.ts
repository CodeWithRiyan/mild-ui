import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TagsInput } from "./index";
import { tagsInputCases } from "@mild-ui/test-cases/tags-input";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(tagsInputCases, rendererFor(tagsInputCases));

const input = () => screen.getByRole("textbox") as HTMLInputElement;
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("TagsInput", () => {
  it("paste splits on commas; the rules say why a tag was left out", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const onReject = vi.fn();
    const { container } = render(TagsInput, {
      props: {
        defaultValue: ["react"],
        max: 3,
        validate: (tag: string) => (tag.length > 10 ? "Tags are at most 10 letters." : null),
        name: "skills",
        "onUpdate:modelValue": onUpdate,
        onReject,
      },
      attrs: { "aria-label": "Skills" },
    });
    await settle();
    input().focus();
    await user.paste("vue, React, svelte, solid");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(["react", "vue", "svelte"]);
    expect(onReject).toHaveBeenCalledWith([
      { tag: "React", reason: "duplicate", message: '"React" is already added.' },
      { tag: "solid", reason: "max", message: '"solid" was not added: at most 3.' },
    ]);
    expect(screen.getByRole("status")).toHaveTextContent(
      '"React" is already added. "solid" was not added: at most 3.',
    );
    expect(
      [...container.querySelectorAll<HTMLInputElement>('input[name="skills"]')].map((i) => i.value),
    ).toEqual(["react", "vue", "svelte"]);
    await user.click(screen.getByRole("button", { name: "Remove vue" }));
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(["react", "svelte"]);
    expect(input()).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("");
    await user.type(input(), "typescript-everything{Enter}");
    await settle();
    expect(screen.getByRole("status")).toHaveTextContent("Tags are at most 10 letters.");
  });

  it("another delimiter, add on blur, duplicates allowed", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render({
      setup: () => () => [
        h(TagsInput, {
          "aria-label": "Emails",
          delimiter: ";",
          addOnBlur: true,
          allowDuplicates: true,
          "onUpdate:modelValue": onUpdate,
        }),
        h("button", { type: "button" }, "After"),
      ],
    });
    await settle();
    await user.type(input(), "a@x.io;a@x.io");
    await user.tab();
    expect(onUpdate).toHaveBeenLastCalledWith(["a@x.io", "a@x.io"]);
  });

  it("read-only adds nothing; class and ui; the list is named Tags without a label", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const { container, unmount } = render(TagsInput, {
      props: {
        defaultValue: ["react"],
        readOnly: true,
        ui: { root: "r", field: "f", tags: "ts", tag: "tg", message: "m" },
        "onUpdate:modelValue": onUpdate,
      },
      attrs: { "aria-label": "Skills", class: "mine" },
    });
    await settle();
    expect(input()).toHaveClass("mild-tags-input__input", "mine");
    expect(container.querySelector(".mild-tags-input")).toHaveClass("r");
    expect(container.querySelector(".mild-tags-input__field")).toHaveClass("f");
    expect(screen.getByRole("list")).toHaveClass("ts");
    expect(screen.getByRole("status")).toHaveClass("m");
    input().focus();
    await user.keyboard("{Backspace}");
    expect(onUpdate).not.toHaveBeenCalled();
    unmount();
    render(TagsInput, { props: { defaultValue: ["a"], "onUpdate:modelValue": onUpdate } });
    await settle();
    expect(screen.getByRole("list")).toHaveAccessibleName("Tags");
    input().focus();
    await user.keyboard("{Backspace}");
    await settle();
    await user.keyboard("{Backspace}");
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });
});
