import { h, nextTick } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { carouselCases } from "@mild-ui/test-cases/carousel";
import { runComponentCases, caseProps } from "../../test-utils/run-cases";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";
import { Carousel, type CarouselProps } from "./index";

runComponentCases(carouselCases, (c) => h(Carousel, caseProps<CarouselProps>(c)));

const items = ["One", "Two", "Three"];
const INTERVAL = 1000;

const visible = () => screen.getAllByRole("tabpanel").filter((slide) => !slide.hidden);
const tab = (name: string) => screen.getByRole("tab", { name });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Carousel", () => {
  it("passes attributes and classes through to the root", () => {
    render(h(Carousel, { items, class: "extra", "data-testid": "c" }));
    expect(screen.getByTestId("c")).toHaveClass("extra", "mild-carousel");
  });

  it("next and previous change the slide and wrap when looping", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { emitted } = render(h(Carousel, { items, onChange }));
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(visible()[0]).toHaveTextContent("Three");
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(visible()[0]).toHaveTextContent("One");
    expect(onChange).toHaveBeenNthCalledWith(1, 2);
    expect(emitted("update:modelValue")).toEqual([[2], [0]]);
  });

  it("does not wrap without loop and disables the ends", async () => {
    const user = userEvent.setup();
    render(h(Carousel, { items, loop: false, defaultIndex: 2 }));
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("follows a controlled index and renders custom slides through the item slot", async () => {
    const { rerender } = render(
      h(
        Carousel,
        { items, modelValue: 1 },
        { item: ({ item, index }: { item: string; index: number }) => `#${index} ${item}` },
      ),
    );
    expect(visible()[0]).toHaveTextContent("#1 Two");
    await rerender({ modelValue: 2 });
    expect(visible()[0]).toHaveTextContent("#2 Three");
  });

  it("indicators select a slide and move with Arrow, Home and End", async () => {
    const user = userEvent.setup();
    render(h(Carousel, { items }));
    await user.click(tab("Slide 3"));
    expect(visible()[0]).toHaveTextContent("Three");
    await user.keyboard("{ArrowRight}");
    expect(tab("Slide 1")).toHaveFocus();
    expect(tab("Slide 1")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(tab("Slide 3")).toHaveFocus();
    await user.keyboard("{ArrowLeft}{Home}");
    expect(tab("Slide 1")).toHaveFocus();
    await user.keyboard("x");
    expect(tab("Slide 1")).toHaveFocus();
  });

  it("mirrors the indicator arrows in a right-to-left page", async () => {
    const user = userEvent.setup();
    render(() => h("div", { dir: "rtl" }, [h(Carousel, { items })]));
    await user.click(tab("Slide 1"));
    await user.keyboard("{ArrowLeft}");
    expect(tab("Slide 2")).toHaveFocus();
  });

  it("without indicators the slides are plain groups", () => {
    render(h(Carousel, { items, showIndicators: false }));
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getAllByRole("group", { hidden: true })).toHaveLength(3);
  });

  it("custom labels apply", () => {
    render(
      h(Carousel, {
        items,
        autoplay: true,
        label: "Sorotan",
        previousLabel: "Sebelumnya",
        getIndicatorLabel: (position: number) => `Slide ke-${position + 1}`,
      }),
    );
    expect(screen.getByRole("region", { name: "Sorotan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeInTheDocument();
    expect(tab("Slide ke-1")).toBeInTheDocument();
  });
});

describe("Carousel autoplay", () => {
  const advance = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await nextTick();
    await nextTick();
  };

  it("rotates on a timer and stops at the end when not looping", async () => {
    vi.useFakeTimers();
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL, loop: false }));
    await nextTick();
    await advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
    // Each slide schedules the next timer after a render, so step one slide at a time.
    await advance(INTERVAL);
    await advance(INTERVAL);
    await advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Three");
  });

  it("the pause button stops rotation, announces slides again, and plays on a second press", async () => {
    vi.useFakeTimers();
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL }));
    await fireEvent.click(screen.getByRole("button", { name: "Pause slide rotation" }));
    await advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("One");
    expect(screen.getByRole("button", { name: "Start slide rotation" })).toBeInTheDocument();
    expect(visible()[0].parentElement).toHaveAttribute("aria-live", "polite");
    await fireEvent.click(screen.getByRole("button", { name: "Start slide rotation" }));
    await advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("holds while the pointer is over it or focus is inside, and resumes after", async () => {
    vi.useFakeTimers();
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL }));
    const region = screen.getByRole("region");
    await fireEvent.mouseEnter(region);
    await advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
    await fireEvent.mouseLeave(region);
    await fireEvent.focusIn(tab("Slide 1"));
    await advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
    await fireEvent.focusOut(tab("Slide 1"), { relatedTarget: document.body });
    await advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("focus moving between its own controls does not resume rotation", async () => {
    vi.useFakeTimers();
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL }));
    await fireEvent.focusIn(tab("Slide 1"));
    await fireEvent.focusOut(tab("Slide 1"), { relatedTarget: tab("Slide 2") });
    await advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
  });

  it("does not rotate under reduced motion and has no pause button to offer", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL }));
    await advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("One");
    expect(screen.queryByRole("button", { name: /slide rotation/ })).toBeNull();
  });

  it("starts rotating when reduced motion is switched off", async () => {
    vi.useFakeTimers();
    let notify: () => void = () => undefined;
    const query = {
      matches: true,
      addEventListener: (_type: string, listener: () => void) => {
        notify = listener;
      },
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal("matchMedia", () => query);
    render(h(Carousel, { items, autoplay: true, interval: INTERVAL }));
    query.matches = false;
    notify();
    await nextTick();
    await advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("a single slide never rotates", async () => {
    vi.useFakeTimers();
    render(h(Carousel, { items: ["Only"], autoplay: true, interval: INTERVAL }));
    await advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("Only");
    expect(screen.queryByRole("button", { name: /slide rotation/ })).toBeNull();
  });
});

describe("Carousel states", () => {
  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(h(Carousel, { items: [] }));
    expect(screen.getByText("No slides")).toBeInTheDocument();
    await rerender({ items, loading: true });
    expect(screen.getByRole("status")).toBeInTheDocument();
    await rerender({ loading: false, error: true, onRetry });
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("slots replace the states", () => {
    render(h(Carousel, { items, error: true }, { error: () => h("p", "Custom") }));
    expect(screen.getByText("Custom")).toBeInTheDocument();
    render(h(Carousel, { items: [] }, { empty: () => h("p", "Nothing") }));
    expect(screen.getByText("Nothing")).toBeInTheDocument();
    render(h(Carousel, { items, loading: true }, { loading: () => h("p", "Wait") }));
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });
});

itHasNoSeriousAxeViolations("Carousel", () => h(Carousel, { items, autoplay: true }));
itHasNoSeriousAxeViolations("Carousel without indicators", () =>
  h(Carousel, { items, showIndicators: false }),
);
