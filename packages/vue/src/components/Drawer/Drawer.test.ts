import { defineComponent, h, nextTick, ref } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Drawer } from "./index";
import { DrawerContent } from "./index";
import { Dialog, DialogBody, DialogCloseButton, DialogHeader, DialogTitle } from "../Dialog";
import { Tooltip } from "../Tooltip";
import { drawerCases } from "@mild-ui/test-cases/drawer";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(drawerCases, rendererFor(drawerCases));

const settle = async () => {
  await nextTick();
  await nextTick();
};

function example(onOpen = vi.fn()) {
  return defineComponent({
    setup() {
      const open = ref(false);
      return () => [
        h("button", { type: "button", onClick: () => (open.value = true) }, "Open"),
        h(
          Drawer,
          {
            open: open.value,
            side: "top",
            size: "sm",
            class: "ov",
            "onUpdate:open": (next: boolean) => {
              open.value = next;
              onOpen(next);
            },
          },
          () =>
            h(DrawerContent, { class: "panel" }, () => [
              h(DialogHeader, () => [h(DialogTitle, () => "Filters"), h(DialogCloseButton)]),
              h(DialogBody, () =>
                h(Tooltip, { content: "Apply the filters" }, () =>
                  h("button", { type: "button" }, "Apply"),
                ),
              ),
            ]),
        ),
      ];
    },
  });
}

describe("Drawer", () => {
  it("opens as a modal dialog on its side, with focus inside; closing returns focus", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(example(onOpen));
    await user.click(screen.getByRole("button", { name: "Open" }));
    await settle();
    const panel = screen.getByRole("dialog", { name: "Filters" });
    expect(panel).toHaveClass("mild-drawer", "mild-drawer--top", "mild-drawer--sm", "panel");
    expect(document.querySelector(".mild-drawer-overlay")).toHaveClass(
      "mild-drawer-overlay--top",
      "ov",
    );
    expect(panel.contains(document.activeElement)).toBe(true);
    await user.click(screen.getByRole("button", { name: "Close" }));
    await settle();
    expect(onOpen).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("is on the overlay stack: a tooltip inside closes first on Escape", async () => {
    const user = userEvent.setup();
    render(example());
    await user.click(screen.getByRole("button", { name: "Open" }));
    await settle();
    const apply = screen.getByRole("button", { name: "Apply" });
    apply.focus();
    await fireEvent.focus(apply);
    await settle();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("a DrawerContent inside a plain Dialog is a right, md panel", async () => {
    render({
      setup: () => () =>
        h(Dialog, { open: true }, () => h(DrawerContent, () => h(DialogTitle, () => "Plain"))),
    });
    await settle();
    expect(screen.getByRole("dialog", { name: "Plain" })).toHaveClass(
      "mild-drawer--right",
      "mild-drawer--md",
    );
  });
});
