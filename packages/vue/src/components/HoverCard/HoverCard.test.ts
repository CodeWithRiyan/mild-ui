import { h, nextTick, ref } from "vue";
import { render, screen } from "@testing-library/vue";
// Synchronous DOM events: the Vue wrapper's async `fireEvent` awaits `waitFor`, which mixes real
// and fake timers under vitest fake timers.
import { fireEvent as dtl } from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hoverCardCases } from "@mild-ui/test-cases/hover-card";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { asComponent } from "../../test-utils/render";
import { seriousAxeViolations } from "../../test-utils/axe";
import { HoverCard } from "./index";

const link = () => h("a", { href: "/mild" }, "@mild");
const slots = { trigger: link, default: () => h("p", "Card body") };

runComponentCases(hoverCardCases, (c) => h(HoverCard, caseProps(c), slots));

const card = () => screen.queryByLabelText("Profile");
const anchor = () => screen.getByRole("link", { name: "@mild" });

async function mount(props: Record<string, unknown> = {}) {
  const view = render(asComponent(() => h(HoverCard, { label: "Profile", ...props }, slots)));
  await nextTick();
  return view;
}

const advance = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await nextTick();
  await nextTick();
};

describe("HoverCard", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens after the open delay on hover and describes the trigger", async () => {
    await mount({ openDelay: 200, closeDelay: 100 });
    dtl.mouseEnter(anchor());
    await advance(199);
    expect(card()).not.toBeInTheDocument();
    await advance(1);
    expect(card()).toHaveTextContent("Card body");
    expect(anchor()).toHaveAttribute("aria-describedby", card()?.id);
  });

  it("closes after the close delay once the pointer leaves", async () => {
    await mount({ openDelay: 0, closeDelay: 100 });
    dtl.mouseEnter(anchor());
    await advance(0);
    expect(card()).toBeInTheDocument();
    dtl.mouseLeave(anchor());
    await advance(99);
    expect(card()).toBeInTheDocument();
    await advance(1);
    expect(card()).not.toBeInTheDocument();
    expect(anchor()).not.toHaveAttribute("aria-describedby");
  });

  it("stays open while the pointer is on the card", async () => {
    await mount({ openDelay: 0, closeDelay: 100 });
    dtl.mouseEnter(anchor());
    await advance(0);
    dtl.mouseLeave(anchor());
    dtl.mouseEnter(card() as HTMLElement);
    await advance(1000);
    expect(card()).toBeInTheDocument();
    dtl.mouseLeave(card() as HTMLElement);
    await advance(100);
    expect(card()).not.toBeInTheDocument();
  });

  it("opens at once on keyboard focus and closes on blur", async () => {
    await mount();
    anchor().focus();
    await advance(0);
    expect(card()).toBeInTheDocument();
    anchor().blur();
    await advance(300);
    expect(card()).not.toBeInTheDocument();
  });

  it("closes on Escape and on a pointer press outside", async () => {
    await mount({ defaultOpen: true });
    await advance(0);
    dtl.keyDown(document.body, { key: "Escape" });
    await advance(0);
    expect(card()).not.toBeInTheDocument();
  });

  it("closes on a press outside the card", async () => {
    await mount({ defaultOpen: true });
    await advance(0);
    dtl.pointerDown(document.body);
    await advance(0);
    expect(card()).not.toBeInTheDocument();
  });

  it("reports changes and works controlled", async () => {
    const onUpdate = vi.fn();
    const open = ref(false);
    render(
      asComponent(() =>
        h(
          HoverCard,
          { label: "Profile", openDelay: 0, open: open.value, "onUpdate:open": onUpdate },
          slots,
        ),
      ),
    );
    await nextTick();
    dtl.mouseEnter(anchor());
    await advance(0);
    expect(onUpdate).toHaveBeenLastCalledWith(true);
    expect(card()).not.toBeInTheDocument();
    open.value = true;
    await advance(0);
    expect(card()).toBeInTheDocument();
  });

  it("renders only the trigger when disabled", async () => {
    await mount({ disabled: true, defaultOpen: true });
    dtl.mouseEnter(anchor());
    await advance(2000);
    expect(card()).not.toBeInTheDocument();
  });

  it("has no serious axe violation while open", async () => {
    vi.useRealTimers();
    await mount({ defaultOpen: true });
    await nextTick();
    await nextTick();
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});
