import { h, nextTick } from "vue";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { drawerCases } from "@mild-ui/test-cases/drawer";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { asComponent } from "../../test-utils/render";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "./index";

const body = () =>
  h(DrawerContent, null, () => [
    h(DrawerHeader, null, () => [
      h(DrawerTitle, null, () => "Filters"),
      h(DrawerDescription, null, () => "Narrow the list"),
      h(DrawerCloseButton),
    ]),
    h(DrawerBody, null, () => h("input", { "aria-label": "Name" })),
    h(DrawerFooter, null, () => h("button", { type: "button" }, "Apply")),
  ]);

async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => h(Drawer, { open: true, ...props }, body)));
  await nextTick();
  await nextTick();
  return view;
}

runComponentCases(drawerCases, (c) =>
  h(Drawer, caseProps<{ open: boolean }>(c), () =>
    h(DrawerContent, null, () => [
      h(DrawerHeader, null, () => h(DrawerTitle, null, () => "Filters")),
      h(DrawerBody, null, () => "Drawer body"),
    ]),
  ),
);

describe("Drawer", () => {
  it("renders a named, described modal dialog", async () => {
    await mount();
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Narrow the list");
  });

  it("renders nothing while closed", async () => {
    await mount({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each(["left", "right", "top", "bottom"])("slides in from the %s", async (side) => {
    await mount({ side });
    expect(screen.getByRole("dialog")).toHaveClass(`mild-drawer--${side}`);
    expect(document.querySelector("[data-dialog-overlay]")).toHaveClass(
      `mild-drawer-overlay--${side}`,
    );
  });

  it("closes on Escape, the close button and the overlay", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    await mount({ "onUpdate:open": onUpdate });
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(document.querySelector("[data-dialog-overlay]") as HTMLElement);
    expect(onUpdate).toHaveBeenCalledTimes(3);
    expect(onUpdate).toHaveBeenCalledWith(false);
  });

  it("exposes its parts as properties", () => {
    expect(Drawer.Content).toBe(DrawerContent);
    expect(Drawer.Title).toBe(DrawerTitle);
    expect(Drawer.Header).toBe(DrawerHeader);
    expect(Drawer.Description).toBe(DrawerDescription);
    expect(Drawer.Body).toBe(DrawerBody);
    expect(Drawer.Footer).toBe(DrawerFooter);
    expect(Drawer.CloseButton).toBe(DrawerCloseButton);
  });

  it("refuses a content part outside a Drawer", () => {
    const spy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(() => render(asComponent(() => h(DrawerContent)))).toThrow("must be rendered inside");
    spy.mockRestore();
  });
});

itHasNoSeriousAxeViolations("Drawer", () =>
  h(Drawer, { open: true }, () =>
    h(DrawerContent, null, () => [
      h(DrawerHeader, null, () => h(DrawerTitle, null, () => "Filters")),
      h(DrawerBody, null, () => "Body"),
    ]),
  ),
);
