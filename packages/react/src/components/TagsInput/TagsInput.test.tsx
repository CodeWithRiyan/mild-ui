import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TagsInput } from "./TagsInput";

const input = () => screen.getByRole("textbox") as HTMLInputElement;

describe("TagsInput", () => {
  it("paste splits on commas; the rules say why a tag was left out", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onReject = vi.fn();
    const { container } = render(
      <TagsInput
        aria-label="Skills"
        defaultValue={["react"]}
        max={3}
        validate={(tag) => (tag.length > 10 ? "Tags are at most 10 letters." : null)}
        onValueChange={onValueChange}
        onReject={onReject}
        name="skills"
      />,
    );
    act(() => input().focus());
    await user.paste("vue, React, svelte, solid");
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "vue", "svelte"]);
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
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "svelte"]);
    expect(input()).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("");
    await user.type(input(), "typescript-everything{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Tags are at most 10 letters.");
  });

  it("another delimiter, add on blur, duplicates allowed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <TagsInput
          aria-label="Emails"
          delimiter=";"
          addOnBlur
          allowDuplicates
          onValueChange={onValueChange}
        />
        <button type="button">After</button>
      </>,
    );
    await user.type(input(), "a@x.io;a@x.io");
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(["a@x.io", "a@x.io"]);
  });

  it("disabled and read-only add nothing; ref, className and ui", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const ref = React.createRef<HTMLInputElement>();
    const { rerender, container } = render(
      <TagsInput
        ref={ref}
        aria-label="Skills"
        defaultValue={["react"]}
        readOnly
        onValueChange={onValueChange}
        className="mine"
        ui={{ root: "r", field: "f", tags: "ts", tag: "tg", message: "m" }}
      />,
    );
    expect(ref.current).toBe(input());
    expect(input()).toHaveClass("mild-tags-input__input", "mine");
    expect(container.firstElementChild).toHaveClass("r");
    expect(container.querySelector(".mild-tags-input__field")).toHaveClass("f");
    expect(screen.getByRole("list")).toHaveClass("ts");
    expect(screen.getByRole("status")).toHaveClass("m");
    act(() => input().focus());
    await user.keyboard("{Backspace}");
    expect(onValueChange).not.toHaveBeenCalled();
    rerender(<TagsInput onValueChange={onValueChange} defaultValue={["a"]} />);
    expect(screen.getByRole("list")).toHaveAccessibleName("Tags");
    act(() => input().focus());
    await user.keyboard("{Backspace}{Backspace}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
