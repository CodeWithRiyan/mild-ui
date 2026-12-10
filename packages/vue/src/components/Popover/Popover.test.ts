import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./index";
import { Button } from "../Button";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";
import { popoverCases } from "@mild-ui/test-cases/popover";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(popoverCases, rendererFor(popoverCases));

function example(props: Record<string, unknown> = {}, contentProps: Record<string, unknown> = {}) {
  return defineComponent({
    setup: () => () => [
      h(Popover, props, () => [
        h(PopoverTrigger, () => h(Button, () => "Filters")),
        h(PopoverContent, contentProps, () => [
          h("input", { "aria-label": "Search" }),
          h(PopoverClose, () => h(Button, () => "Done")),
        ]),
      ]),
      h("button", { type: "button" }, "Outside"),
    ],
  });
}

const trigger = () => screen.getByRole("button", { name: "Filters" });
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe("Popover", () => {
  it("wires the trigger to a hidden dialog teleported to the body", async () => {
    render(example());
    await settle();
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    const content = document.getElementById(trigger().getAttribute("aria-controls")!)!;
    expect(content).toHaveAttribute("role", "dialog");
    expect(content).toHaveAttribute("hidden");
    expect(content).toHaveAttribute("aria-labelledby", trigger().id);
    expect(content.parentElement).toBe(document.body);
  });

  it("an id given to the content does not replace the one the trigger's aria-controls names", async () => {
    render(example({}, { id: "mine", "data-testid": "content" }));
    await settle();
    const content = screen.getByTestId("content");
    expect(content.id).not.toBe("mine");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
  });

  it("opens on click with focus inside, closes on Escape with focus back", async () => {
    const onUpdate = vi.fn();
    const user = userEvent.setup();
    render(example({ "onUpdate:open": onUpdate }));
    await settle();
    await user.click(trigger());
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();

    await user.keyboard("{Escape}");
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("closes on a click outside and through PopoverClose", async () => {
    const user = userEvent.setup();
    render(example({ defaultOpen: true }));
    await settle();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger());
    await settle();
    await user.click(screen.getByRole("button", { name: "Done" }));
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("follows v-model:open; a parent that ignores the change keeps it as it is", async () => {
    const open = ref(false);
    const user = userEvent.setup();
    render(
      defineComponent({
        setup: () => () =>
          h(Popover, { open: open.value }, () => [
            h(PopoverTrigger, () => h(Button, () => "Filters")),
            h(PopoverContent, () => "Panel"),
          ]),
      }),
    );
    await settle();
    await user.click(trigger());
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    open.value = true;
    await settle();
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("traps focus with trapFocus; takes its own name, an initial focus and an arrow", async () => {
    const user = userEvent.setup();
    render(example({ trapFocus: true, placement: "top-start" }));
    await settle();
    await user.click(trigger());
    await settle();
    await user.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
  });

  it("takes its own name, an initial focus (a getter) and an arrow", async () => {
    const done = ref<{ $el: HTMLElement } | null>(null);
    render(
      defineComponent({
        setup: () => () =>
          h(Popover, { defaultOpen: true }, () => [
            h(PopoverTrigger, () => h(Button, () => "Filters")),
            h(
              PopoverContent,
              {
                "aria-label": "Filter options",
                arrow: true,
                class: "x",
                initialFocus: () => done.value?.$el,
              },
              () => [
                h("input", { "aria-label": "Search" }),
                h(Button, { ref: done }, () => "Done"),
              ],
            ),
          ]),
      }),
    );
    await settle();
    const content = screen.getByRole("dialog", { name: "Filter options" });
    expect(content).not.toHaveAttribute("aria-labelledby");
    expect(content).toHaveClass("mild-popover", "x");
    expect(content.querySelector(".mild-popover__arrow")).toHaveAttribute("data-side");
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
  });

  it("takes an initial focus element", async () => {
    const element = document.createElement("button");
    document.body.append(element);
    render(
      h(Popover, { defaultOpen: true }, () => [
        h(PopoverTrigger, () => h(Button, () => "Filters")),
        h(PopoverContent, { initialFocus: element }, () => "Panel"),
      ]),
    );
    await settle();
    expect(element).toHaveFocus();
    element.remove();
  });

  it("inside a dialog, Escape closes the popover first", async () => {
    const onDialog = vi.fn();
    const user = userEvent.setup();
    render(
      h(Dialog, { open: true, "onUpdate:open": onDialog }, () =>
        h(DialogContent, () => [
          h(DialogTitle, () => "Settings"),
          h(Popover, () => [
            h(PopoverTrigger, () => h(Button, () => "Filters")),
            h(PopoverContent, () => h("input", { "aria-label": "Search" })),
          ]),
        ]),
      ),
    );
    await settle();
    await user.click(trigger());
    await settle();
    expect(screen.getByRole("textbox", { name: "Search" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("dialog", { name: "Filters" })).toBeNull();
    expect(onDialog).not.toHaveBeenCalled();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onDialog).toHaveBeenCalledWith(false);
  });

  it("without a trigger, the panel is its own anchor", async () => {
    render(h(Popover, { defaultOpen: true }, () => h(PopoverContent, () => "Panel")));
    await settle();
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("keeps the trigger's own handlers", async () => {
    const onClick = vi.fn();
    render(
      h(Popover, () => [
        h(PopoverTrigger, () => h(Button, { onClick }, () => "Filters")),
        h(PopoverContent, () => "Panel"),
      ]),
    );
    await settle();
    await fireEvent.click(trigger());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("throws helpful errors outside a popover, and for several trigger children", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(PopoverContent))).toThrow("<PopoverContent> must be rendered inside");
    expect(() =>
      render(h(Popover, () => h(PopoverTrigger, () => [h("button", "a"), h("button", "b")]))),
    ).toThrow("<PopoverTrigger> expects exactly one child element");
    expect(() => render(h(Popover, () => h(PopoverTrigger)))).toThrow("exactly one child");
    expect(() => render(h(Popover, () => h(PopoverClose)))).toThrow("exactly one child");
    warn.mockRestore();
  });
});
