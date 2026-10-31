import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { seriousAxeViolations } from "../../test-utils/axe";
import { HoverCard, type HoverCardProps } from "./HoverCard";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function renderCard(props: Partial<HoverCardProps> = {}) {
  return render(
    <HoverCard trigger={<a href="/mild">@mild</a>} label="Profile" {...props}>
      <p>Card body</p>
    </HoverCard>,
  );
}

const link = () => screen.getByRole("link", { name: "@mild" });
const card = () => screen.queryByLabelText("Profile");

describe("HoverCard", () => {
  it("opens after the open delay on hover and describes the trigger", () => {
    renderCard({ openDelay: 200, closeDelay: 100 });
    fireEvent.mouseEnter(link());
    act(() => vi.advanceTimersByTime(199));
    expect(card()).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(card()).toHaveTextContent("Card body");
    expect(link()).toHaveAttribute("aria-describedby", card()?.id);
  });

  it("closes after the close delay once the pointer leaves", () => {
    renderCard({ openDelay: 0, closeDelay: 100 });
    fireEvent.mouseEnter(link());
    act(() => vi.advanceTimersByTime(0));
    expect(card()).toBeInTheDocument();
    fireEvent.mouseLeave(link());
    act(() => vi.advanceTimersByTime(99));
    expect(card()).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(card()).not.toBeInTheDocument();
    expect(link()).not.toHaveAttribute("aria-describedby");
  });

  it("stays open while the pointer is on the card", () => {
    renderCard({ openDelay: 0, closeDelay: 100 });
    fireEvent.mouseEnter(link());
    act(() => vi.advanceTimersByTime(0));
    fireEvent.mouseLeave(link());
    fireEvent.mouseEnter(card() as HTMLElement);
    act(() => vi.advanceTimersByTime(1000));
    expect(card()).toBeInTheDocument();
    fireEvent.mouseLeave(card() as HTMLElement);
    act(() => vi.advanceTimersByTime(100));
    expect(card()).not.toBeInTheDocument();
  });

  it("opens at once on keyboard focus and closes on blur", () => {
    renderCard();
    act(() => link().focus());
    expect(card()).toBeInTheDocument();
    act(() => link().blur());
    act(() => vi.advanceTimersByTime(300));
    expect(card()).not.toBeInTheDocument();
  });

  it("closes on Escape and on a press outside", () => {
    renderCard({ defaultOpen: true });
    expect(card()).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(card()).not.toBeInTheDocument();
  });

  it("closes on a pointer press outside the card", () => {
    renderCard({ defaultOpen: true });
    fireEvent.pointerDown(document.body);
    expect(card()).not.toBeInTheDocument();
  });

  it("reports changes and works controlled", () => {
    const onOpenChange = vi.fn();
    const { rerender } = renderCard({ open: false, onOpenChange, openDelay: 0 });
    fireEvent.mouseEnter(link());
    act(() => vi.advanceTimersByTime(0));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(card()).not.toBeInTheDocument();
    rerender(
      <HoverCard
        open
        onOpenChange={onOpenChange}
        trigger={<a href="/mild">@mild</a>}
        label="Profile"
      >
        <p>Card body</p>
      </HoverCard>,
    );
    expect(card()).toBeInTheDocument();
  });

  it("renders only the trigger when disabled", () => {
    renderCard({ disabled: true, defaultOpen: true });
    expect(card()).not.toBeInTheDocument();
    fireEvent.mouseEnter(link());
    act(() => vi.advanceTimersByTime(2000));
    expect(card()).not.toBeInTheDocument();
  });

  it("keeps the trigger's own ref", () => {
    const ref = React.createRef<HTMLAnchorElement>();
    render(
      <HoverCard
        trigger={
          <a href="/mild" ref={ref}>
            @mild
          </a>
        }
      >
        <p>Body</p>
      </HoverCard>,
    );
    expect(ref.current).toBe(link());
  });

  it("has no serious axe violation while open", async () => {
    vi.useRealTimers();
    renderCard({ defaultOpen: true });
    expect(await seriousAxeViolations(document.body)).toEqual([]);
  });
});
