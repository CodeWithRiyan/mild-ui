import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen, waitFor } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { popoverCases } from "@mild-ui/test-cases/popover";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { asComponent } from "../../test-utils/render";
import { seriousAxeViolations } from "../../test-utils/axe";
import { mockLayout } from "../../test-utils/layout";
import { Dialog, DialogContent, DialogTitle } from "../Dialog";
import { Popover } from "./index";

const trigger = () => h("button", { type: "button", "data-layout-reference": "" }, "Open");
const body = () => [
  h("button", { type: "button" }, "Inside one"),
  h("button", { type: "button" }, "Inside two"),
];

function popover(props: Record<string, unknown> = {}) {
  return h(Popover, { label: "Details", ...props }, { trigger, default: body });
}

async function mount(props: Record<string, unknown> = {}) {
  const view = render(
    asComponent(() => [popover(props), h("button", { type: "button" }, "Outside")]),
  );
  await nextTick();
  return view;
}

const openButton = () => screen.getByRole("button", { name: "Open" });
const settle = async () => {
  await nextTick();
  await nextTick();
};

runComponentCases(popoverCases, (c) =>
  h(Popover, caseProps(c), {
    trigger: () => h("button", { type: "button" }, "Open"),
    default: () => h("p", "Panel body"),
  }),
);

describe("Popover", () => {
  it("opens on click, focuses the first control inside, and links the trigger to the panel", async () => {
    const user = userEvent.setup();
    await mount();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(openButton());
    await settle();
    const panel = screen.getByRole("dialog", { name: "Details" });
    expect(openButton()).toHaveAttribute("aria-expanded", "true");
    expect(openButton()).toHaveAttribute("aria-controls", panel.id);
    expect(screen.getByRole("button", { name: "Inside one" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(openButton());
    await settle();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openButton()).toHaveFocus();
  });

  it("closes on a press outside", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(openButton());
    await settle();
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("toggles closed when the trigger is pressed again", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(openButton());
    await settle();
    await user.click(openButton());
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes when Tab leaves the panel, and focus lands on the trigger", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(openButton());
    await settle();
    await user.tab();
    expect(screen.getByRole("button", { name: "Inside two" })).toHaveFocus();
    await user.tab();
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openButton()).toHaveFocus();
  });

  it("can ignore Escape and outside presses", async () => {
    const user = userEvent.setup();
    await mount({ closeOnEscape: false, closeOnOutsidePress: false });
    await user.click(openButton());
    await settle();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Outside" }));
    await settle();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("works controlled with v-model:open", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    const open = ref(false);
    render(
      asComponent(() =>
        popover({
          open: open.value,
          "onUpdate:open": (next: boolean) => {
            onUpdate(next);
          },
        }),
      ),
    );
    await user.click(openButton());
    await settle();
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    open.value = true;
    await settle();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    await mount({ disabled: true });
    await user.click(openButton());
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("respects a trigger click handler that prevents default", async () => {
    const user = userEvent.setup();
    render(
      asComponent(() =>
        h(Popover, null, {
          trigger: () =>
            h(
              "button",
              { type: "button", onClick: (event: Event) => event.preventDefault() },
              "Open",
            ),
          default: () => h("p", "Body"),
        }),
      ),
    );
    await user.click(openButton());
    await settle();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("needs exactly one trigger element", () => {
    const error = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(() =>
      render(asComponent(() => h(Popover, null, { trigger: () => [h("a"), h("b")] }))),
    ).toThrow(/exactly one trigger/);
    error.mockRestore();
  });

  it("mounts the panel in the container", async () => {
    const user = userEvent.setup();
    const host = document.createElement("div");
    document.body.append(host);
    await mount({ container: host });
    await user.click(openButton());
    await settle();
    expect(host).toContainElement(screen.getByRole("dialog"));
    host.remove();
  });

  it("on Escape closes only the popover, not the dialog it was opened from", async () => {
    const user = userEvent.setup();
    const onDialog = vi.fn();
    const Host = defineComponent({
      setup: () => () =>
        h(Dialog, { open: true, "onUpdate:open": onDialog }, () =>
          h(DialogContent, null, () => [h(DialogTitle, null, () => "Settings"), popover()]),
        ),
    });
    render(Host);
    await settle();
    await user.click(openButton());
    await settle();
    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await settle();
    expect(screen.queryByRole("dialog", { name: "Details" })).not.toBeInTheDocument();
    expect(onDialog).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onDialog).toHaveBeenCalledWith(false);
  });

  it("has no serious axe violation while open", async () => {
    const user = userEvent.setup();
    await mount();
    await user.click(openButton());
    await settle();
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});

describe("Popover placement", () => {
  let restore: (() => void) | null = null;
  afterEach(() => {
    restore?.();
    restore = null;
  });
  const isPanel = (element: HTMLElement) => element.getAttribute("role") === "dialog";

  it.each([
    ["top", { left: 450, top: 10 }, "bottom"],
    ["bottom", { left: 450, top: 750 }, "top"],
    ["left", { left: 10, top: 400 }, "right"],
    ["right", { left: 890, top: 400 }, "left"],
  ] as const)("flips away from the %s viewport edge", async (placement, at, flipped) => {
    restore = mockLayout(
      { ...at, width: 100, height: 40 },
      { left: 0, top: 0, width: 200, height: 100 },
      isPanel,
    );
    await mount({ placement, defaultOpen: true });
    await settle();
    await waitFor(() =>
      expect(screen.getByRole("dialog")).toHaveAttribute("data-placement", flipped),
    );
  });
});
