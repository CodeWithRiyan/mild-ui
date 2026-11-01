import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Carousel } from "./Carousel";
import { itHasNoSeriousAxeViolations } from "../../test-utils/axe";

const items = ["One", "Two", "Three"];
const INTERVAL = 1000;

const visible = () => screen.getAllByRole("tabpanel").filter((slide) => !slide.hidden);
const tab = (name: string) => screen.getByRole("tab", { name });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Carousel", () => {
  it("forwards its ref and passes attributes through", () => {
    const ref = React.createRef<HTMLElement>();
    render(<Carousel ref={ref} items={items} data-testid="c" className="extra" />);
    expect(ref.current).toBe(screen.getByTestId("c"));
    expect(ref.current).toHaveClass("extra", "mild-carousel");
  });

  it("next and previous change the slide and wrap when looping", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<Carousel items={items} onIndexChange={onIndexChange} />);
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(visible()[0]).toHaveTextContent("Three");
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(visible()[0]).toHaveTextContent("One");
    expect(onIndexChange).toHaveBeenNthCalledWith(1, 2);
  });

  it("does not wrap without loop and disables the ends", async () => {
    const user = userEvent.setup();
    render(<Carousel items={items} loop={false} defaultIndex={2} />);
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("follows a controlled index and renders custom slides", () => {
    const { rerender } = render(
      <Carousel items={items} index={1} renderItem={(item, index) => `#${index} ${item}`} />,
    );
    expect(visible()[0]).toHaveTextContent("#1 Two");
    rerender(<Carousel items={items} index={2} renderItem={(item) => item} />);
    expect(visible()[0]).toHaveTextContent("Three");
  });

  it("indicators select a slide and move with Arrow, Home and End", async () => {
    const user = userEvent.setup();
    render(<Carousel items={items} />);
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
    render(
      <div dir="rtl">
        <Carousel items={items} />
      </div>,
    );
    await user.click(tab("Slide 1"));
    await user.keyboard("{ArrowLeft}");
    expect(tab("Slide 2")).toHaveFocus();
  });

  it("without indicators the slides are plain groups", () => {
    render(<Carousel items={items} showIndicators={false} />);
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getAllByRole("group", { hidden: true })).toHaveLength(3);
  });

  it("custom labels apply", () => {
    render(
      <Carousel
        items={items}
        autoplay
        label="Sorotan"
        previousLabel="Sebelumnya"
        getIndicatorLabel={(position) => `Slide ke-${position + 1}`}
      />,
    );
    expect(screen.getByRole("region", { name: "Sorotan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeInTheDocument();
    expect(tab("Slide ke-1")).toBeInTheDocument();
  });
});

describe("Carousel autoplay", () => {
  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it("rotates on a timer and stops at the end when not looping", () => {
    vi.useFakeTimers();
    render(<Carousel items={items} autoplay interval={INTERVAL} loop={false} />);
    advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
    advance(INTERVAL * 5);
    expect(visible()[0]).toHaveTextContent("Three");
  });

  it("the pause button stops rotation, announces slides again, and plays on a second press", () => {
    vi.useFakeTimers();
    render(<Carousel items={items} autoplay interval={INTERVAL} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause slide rotation" }));
    advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("One");
    expect(screen.getByRole("button", { name: "Start slide rotation" })).toBeInTheDocument();
    expect(visible()[0].parentElement).toHaveAttribute("aria-live", "polite");
    fireEvent.click(screen.getByRole("button", { name: "Start slide rotation" }));
    advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("holds while the pointer is over it or focus is inside, and resumes after", () => {
    vi.useFakeTimers();
    render(<Carousel items={items} autoplay interval={INTERVAL} />);
    const region = screen.getByRole("region");
    fireEvent.mouseEnter(region);
    advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
    fireEvent.mouseLeave(region);
    fireEvent.focus(tab("Slide 1"));
    advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
    fireEvent.blur(tab("Slide 1"), { relatedTarget: document.body });
    advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("focus moving between its own controls does not resume rotation", () => {
    vi.useFakeTimers();
    render(<Carousel items={items} autoplay interval={INTERVAL} />);
    fireEvent.focus(tab("Slide 1"));
    fireEvent.blur(tab("Slide 1"), { relatedTarget: tab("Slide 2") });
    advance(INTERVAL * 2);
    expect(visible()[0]).toHaveTextContent("One");
  });

  it("does not rotate under reduced motion and has no pause button to offer", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(<Carousel items={items} autoplay interval={INTERVAL} />);
    advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("One");
    expect(screen.queryByRole("button", { name: /slide rotation/ })).toBeNull();
  });

  it("starts rotating when reduced motion is switched off", () => {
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
    render(<Carousel items={items} autoplay interval={INTERVAL} />);
    query.matches = false;
    act(() => notify());
    advance(INTERVAL);
    expect(visible()[0]).toHaveTextContent("Two");
  });

  it("a single slide never rotates", () => {
    vi.useFakeTimers();
    render(<Carousel items={["Only"]} autoplay interval={INTERVAL} />);
    advance(INTERVAL * 3);
    expect(visible()[0]).toHaveTextContent("Only");
    expect(screen.queryByRole("button", { name: /slide rotation/ })).toBeNull();
  });
});

describe("Carousel states", () => {
  it("shows the empty, loading and error states with a working retry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<Carousel items={[]} />);
    expect(screen.getByText("No slides")).toBeInTheDocument();
    rerender(<Carousel items={items} loading />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    rerender(<Carousel items={items} error onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

itHasNoSeriousAxeViolations("Carousel", () => <Carousel items={items} autoplay />);
itHasNoSeriousAxeViolations("Carousel without indicators", () => (
  <Carousel items={items} showIndicators={false} />
));
