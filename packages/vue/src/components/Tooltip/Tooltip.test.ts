import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
// The synchronous DOM Testing Library events: the Vue wrapper's async `fireEvent` awaits
// `waitFor`, which under vitest fake timers mixes real and fake timers and cancels the
// component's own countdown.
import { fireEvent as dtl } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tooltipCases } from "@mild-ui/test-cases/tooltip";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";
import { asComponent } from "../../test-utils/render";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Tooltip } from "./index";
import { Button } from "../Button";

runComponentCases(tooltipCases, rendererFor(tooltipCases));

describe("Tooltip (WAI-ARIA tooltip pattern)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const tick = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await nextTick();
  };

  it("describes the trigger with a hidden role=tooltip element", () => {
    render(
      h(Tooltip, { label: "Save your changes" }, () => h("button", { type: "button" }, "Save")),
    );
    const button = screen.getByRole("button", { name: "Save" });
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip).toHaveAttribute("hidden");
    expect(tooltip).toHaveClass("mild-tooltip", "mild-tooltip--top");
    expect(button).toHaveAttribute("aria-describedby", tooltip.id);
    expect(button).toHaveAccessibleDescription("Save your changes");
  });

  it("shows on hover after the delay and hides after leaving", async () => {
    render(
      h(Tooltip, { label: "Tip", openDelay: 300, closeDelay: 100 }, () =>
        h("button", { type: "button" }, "Save"),
      ),
    );
    const button = screen.getByRole("button");
    dtl.mouseEnter(button);
    await nextTick();
    await tick(299);
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveAttribute("hidden");
    await tick(1);
    expect(screen.getByRole("tooltip")).toBeVisible();
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-state", "open");

    dtl.mouseLeave(button);
    await nextTick();
    await tick(100);
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveAttribute("hidden");
  });

  it("shows on keyboard focus at once and hides on Escape and on blur", async () => {
    render(h(Tooltip, { label: "Tip" }, () => h("button", { type: "button" }, "Save")));
    const button = screen.getByRole("button");
    dtl.focus(button);
    await nextTick();
    await tick(0);
    expect(screen.getByRole("tooltip")).toBeVisible();

    dtl.keyDown(button, { key: "Escape" });
    await nextTick();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveAttribute("hidden");

    dtl.blur(button);
    await nextTick();
    dtl.focus(button);
    await nextTick();
    await tick(0);
    expect(screen.getByRole("tooltip")).toBeVisible();
    dtl.blur(button);
    await nextTick();
    await tick(0);
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveAttribute("hidden");
  });

  it("wraps a component trigger, maps placement / multiline and takes a rich label", () => {
    render(
      h(
        Tooltip,
        { placement: "right", multiline: true, id: "tip" },
        { default: () => h(Button, () => "Save"), label: () => h("em", "Rich tip") },
      ),
    );
    const button = screen.getByRole("button", { name: "Save" });
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip).toHaveAttribute("id", "tip");
    expect(tooltip).toHaveClass("mild-tooltip--right", "mild-tooltip--multiline");
    expect(tooltip.querySelector("em")).toHaveTextContent("Rich tip");
    expect(button).toHaveAttribute("aria-describedby", "tip");
  });

  it("keeps the open state when a delay change recreates the behaviour", async () => {
    const delay = ref(300);
    render(
      asComponent(() =>
        h(Tooltip, { label: "Tip", openDelay: delay.value }, () =>
          h("button", { type: "button" }, "Save"),
        ),
      ),
    );
    const button = screen.getByRole("button");
    dtl.focus(button);
    await nextTick();
    expect(screen.getByRole("tooltip")).toBeVisible();

    delay.value = 500;
    await nextTick();
    await nextTick();
    expect(screen.getByRole("tooltip")).toBeVisible();
    // The new instance knows it is open, so blur still hides it.
    dtl.blur(button);
    await nextTick();
    expect(screen.getByRole("tooltip", { hidden: true })).toHaveAttribute("hidden");
  });

  it("renders only the child when disabled", () => {
    render(
      h(Tooltip, { label: "Tip", disabled: true }, () => h("button", { type: "button" }, "Save")),
    );
    expect(screen.queryByRole("tooltip", { hidden: true })).toBeNull();
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-describedby");
    expect(document.querySelector(".mild-tooltip-anchor")).toBeNull();
  });

  it("skips comments, whitespace and fragments around the single child", () => {
    render(
      asComponent(() =>
        h(Tooltip, { label: "Tip" }, () => [null, " ", [h("button", { type: "button" }, "Only")]]),
      ),
    );
    expect(screen.getByRole("button", { name: "Only" })).toHaveAttribute("aria-describedby");
  });

  it("describes itself when the child has no element to attach to", () => {
    const Empty = defineComponent({ setup: () => () => null });
    render(h(Tooltip, { label: "Tip" }, () => h(Empty)));
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("requires exactly one child", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() =>
      render(asComponent(() => h(Tooltip, { label: "Tip" }, () => [h("b", "a"), h("b", "b")]))),
    ).toThrow("exactly one child");
    warn.mockRestore();
  });
});

describe("Tooltip placement (positioner)", () => {
  function fakeRect(element: Element, x: number, y: number, width: number, height: number) {
    vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
      x,
      y,
      width,
      height,
      left: x,
      top: y,
      right: x + width,
      bottom: y + height,
      toJSON: () => ({}),
    } as DOMRect);
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("places the bubble on its side once it shows, and flips when there is no room", async () => {
    const placement = ref<"top" | "right">("top");
    render(
      asComponent(() =>
        h(Tooltip, { label: "Tip", placement: placement.value }, () =>
          h("button", { type: "button" }, "Save"),
        ),
      ),
    );
    const button = screen.getByRole("button");
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    fakeRect(button, 400, 300, 100, 40);
    fakeRect(tooltip, 0, 0, 60, 24);

    dtl.focus(button);
    await nextTick();
    expect(tooltip).toHaveAttribute("data-side", "top");
    expect(tooltip.style.left).toBe("420px");
    expect(tooltip.style.top).toBe("268px");

    // Near the top of the viewport: no room above, so it shows below.
    dtl.blur(button);
    await nextTick();
    fakeRect(button, 400, 4, 100, 40);
    dtl.focus(button);
    await nextTick();
    expect(tooltip).toHaveAttribute("data-side", "bottom");

    // A new placement prop is used on the next update.
    placement.value = "right";
    await nextTick();
    expect(tooltip).toHaveAttribute("data-side", "right");
  });
});

itHasNoSeriousAxeViolations("Tooltip", () =>
  h("div", [
    h(Tooltip, { label: "Save your changes" }, () => h("button", { type: "button" }, "Save")),
    h(Tooltip, { label: "Delete", placement: "bottom" }, () =>
      h(Button, { variant: "destructive" }, () => "Delete"),
    ),
  ]),
);
