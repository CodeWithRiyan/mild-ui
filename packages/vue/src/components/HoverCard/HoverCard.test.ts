import { defineComponent, h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
import { fireEvent as dtl } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./index";
import { hoverCardCases } from "@mild-ui/test-cases/hover-card";
import { runComponentCases } from "../../test-utils/run-cases";
import { rendererFor } from "../../test-utils/case-renderers";

runComponentCases(hoverCardCases, rendererFor(hoverCardCases));

function example(props: Record<string, unknown> = {}, arrow = false) {
  return defineComponent({
    setup: () => () =>
      h(HoverCard, props, () => [
        h(HoverCardTrigger, () => h("a", { href: "/people/ada" }, "@ada")),
        h(HoverCardContent, { arrow, class: "profile" }, () => "Ada Lovelace"),
      ]),
  });
}

const link = () => screen.getByRole("link", { name: "@ada" });
const card = () => document.querySelector<HTMLElement>(".mild-hover-card")!;
const wait = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await nextTick();
  await nextTick();
};

describe("HoverCard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the card hidden, in the body, and adds nothing to the link", async () => {
    render(example());
    await wait(0);
    expect(card()).toHaveAttribute("hidden");
    expect(card()).toHaveAttribute("data-state", "closed");
    expect(card()).toHaveClass("mild-hover-card", "profile");
    expect(card().parentElement).toBe(document.body);
    expect(link().getAttributeNames().sort()).toEqual(["href"]);
  });

  it("opens 700ms after the pointer enters and closes 300ms after it leaves", async () => {
    const onUpdate = vi.fn();
    render(example({ "onUpdate:open": onUpdate }));
    await wait(0);
    dtl.mouseEnter(link());
    await wait(699);
    expect(card()).toHaveAttribute("hidden");
    await wait(1);
    expect(card()).not.toHaveAttribute("hidden");
    expect(card()).toHaveAttribute("data-state", "open");
    expect(onUpdate).toHaveBeenLastCalledWith(true);

    dtl.mouseLeave(link());
    dtl.mouseEnter(card());
    await wait(1000);
    expect(card()).not.toHaveAttribute("hidden");
    dtl.mouseLeave(card());
    await wait(300);
    expect(card()).toHaveAttribute("hidden");
    expect(onUpdate).toHaveBeenLastCalledWith(false);
  });

  it("opens at once on focus, closes on Escape and on blur", async () => {
    render(example({ openDelay: 100, closeDelay: 50 }));
    await wait(0);
    dtl.focus(link());
    await wait(0);
    expect(card()).not.toHaveAttribute("hidden");
    dtl.keyDown(link(), { key: "Escape" });
    await wait(0);
    expect(card()).toHaveAttribute("hidden");
    dtl.blur(link());
    dtl.focus(link());
    await wait(0);
    expect(card()).not.toHaveAttribute("hidden");
    dtl.blur(link());
    await wait(0);
    expect(card()).toHaveAttribute("hidden");
  });

  it("follows v-model:open, and draws an arrow", async () => {
    const open = ref(true);
    render(
      defineComponent({
        setup: () => () => h(example({ open: open.value, placement: "right" }, true)),
      }),
    );
    await wait(0);
    expect(card()).not.toHaveAttribute("hidden");
    expect(card().querySelector(".mild-hover-card__arrow")).toHaveAttribute("aria-hidden", "true");
    open.value = false;
    await wait(0);
    expect(card()).toHaveAttribute("hidden");
  });

  it("a parent that ignores update:open keeps the card as it is", async () => {
    render(example({ open: false }));
    await wait(0);
    dtl.focus(link());
    await wait(0);
    expect(card()).toHaveAttribute("hidden");
  });

  it("without a trigger, the card is its own anchor", async () => {
    render(h(HoverCard, { defaultOpen: true }, () => h(HoverCardContent, () => "Card")));
    await wait(0);
    expect(card()).not.toHaveAttribute("hidden");
  });

  it("throws helpful errors outside a hover card", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => render(h(HoverCardContent))).toThrow("<HoverCardContent> must be rendered inside");
    expect(() => render(h(HoverCard, () => h(HoverCardTrigger)))).toThrow("exactly one child");
    warn.mockRestore();
  });
});
